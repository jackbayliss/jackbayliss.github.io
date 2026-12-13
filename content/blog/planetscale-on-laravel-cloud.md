---
title: "PlanetScale on Laravel Cloud: Moving a 15-Year-Old App"
showToc: true
date: 2026-12-13
tags: ['PHP', 'Laravel', 'Laravel Cloud', 'PlanetScale', 'MySQL']
description: "Running PlanetScale on Laravel Cloud: how we moved a 15-year-old app, the 100k row limit, DB::olap(), 20s transactions and running Vitess locally."
---

So, at the end of my [Laravel Cloud post](/blog/migrating-to-laravel-cloud/) I said I'd also moved us over to [PlanetScale](https://planetscale.com), and that it was a blog post for another day.. well, here it is!

We're now running PlanetScale on Laravel Cloud, with a 15-year-old Laravel app. This is how it works, what it took to get there, and what broke along the way.

## Can you use PlanetScale with Laravel Cloud?

Yes, but [it's only available on Private Cloud](https://laravel.com/cloud/app-resources), so you'll need to speak to Laravel's sales team to get it set up. Your database lives in PlanetScale, you add its credentials to your environment, and the usage can go on your Laravel Cloud bill.

We're a [Laravel Private Cloud](https://laravel.com/cloud/private-cloud) customer, which basically means you get your own isolated version of Cloud, and Laravel look after it for you.

If you're creating a new database, put it in the same AWS region as your Cloud environment, so your queries aren't travelling further than they need to. PlanetScale do Postgres as well, but we're on MySQL, so that's what this post is about.

So Cloud looks after the app, the queues and the scaling, PlanetScale looks after the database, and we get to just focus on the app.

## What we had before

Before PlanetScale we were on a generic MySQL supplier, and it was generally shit. We had one replica, and it would go down at times.

We had to manually check for heavy queries, and when there was one the provider wouldn't tell us where in the code it was coming from. So we had to mentally and physically go and find it.. in 15 years worth of code.

It wouldn't auto update either. We had to manually ask the host why our MySQL wasn't on the LTS version.. then they'd update it, and take down prod 💀

## Moving to PlanetScale was hard to begin with

I'm not gonna lie, it was a struggle. With an app this old, it wasn't a case of changing the `DB_HOST` and calling it a day.

PlanetScale's MySQL runs on Vitess, and that comes with [some limits](https://planetscale.com/docs/vitess/troubleshooting/planetscale-system-limits). The two you'll want to know about are:

- **100k rows per query**, and that's for rows returned, updated or deleted. You'll want [chunking](#fixing-row-count-exceeded-100000-with-chunking) or [OLAP](#using-dbolap-for-big-reports)
- **20 seconds per transaction**, so [keep an eye on the slow ones](#planetscales-20-second-transaction-limit)

If you're starting a new app you might never notice them. We noticed 😅

### Fixing "Row count exceeded 100000" with chunking

If you go over PlanetScale's 100k row limit, you'll see this:

```
vttablet: rpc error: code = Aborted desc = Row count exceeded 100000
```

So first up, we had to change things to use chunking. If you're pulling back or updating a load of rows, you do it in bits instead of all at once:

```php
Product::query()
    ->where('discontinued', true)
    ->chunkById(1000, function ($products) {
        // Do your thing, 1,000 at a time...
    });
```

### Using DB::olap() for big reports

Chunking doesn't help with everything though. We have some big analytical reports, and you can't really chunk a massive `group by`.

After some digging we found OLAP mode. Vitess has a "workload" setting which is `oltp` by default, and if you switch it to `olap` the 100k limit on returned rows goes away. So you end up with something like this:

```php
try {
    DB::statement("set workload = 'olap'");
    // Run your big query...
} finally {
    DB::statement("set workload = 'oltp'");
}
```

Which works, but there's a couple of gremlins. `DB::statement()` only sets it on the write connection, so if you have read replicas your `SELECT` can still hit the limit. And if you forget to switch it back, it leaks into the next job or request.

We were macro'ing this in our app, so I [PR'd it to Laravel](https://github.com/laravel/framework/pull/61932). If you're on **v13.36.0 and above** you can just use `DB::olap()`:

```php
$revenue = DB::olap(fn () => Order::query()
    ->selectRaw("customer_id, date_format(created_at, '%Y-%m') as month, sum(total) as revenue")
    ->where('created_at', '>=', now()->subYears(3))
    ->groupBy('customer_id', 'month')
    ->get()
);
```

It sorts out both connections and switches back when it's done. If you're on plain MySQL locally it just runs the query, so you don't need to worry about it.

One thing to note, OLAP only helps with rows you're getting back. Updates and deletes are still capped at 100k, so you'll want to chunk those.

### PlanetScale's 20 second transaction limit

This is the other one that'll catch you out on an older app. If a transaction runs for longer than 20 seconds it gets killed, and the error has `exceeded timeout: 20s` in it.

We'd only find out about a slow one once that had already happened. From **Laravel v13.44.0** there's [`DB::whenTransactionRunsLongerThan()`](https://github.com/laravel/framework/pull/62423), which lets you see them creeping up:

```php
DB::whenTransactionRunsLongerThan(CarbonInterval::seconds(15), function ($connection, $event, $duration) {
    Log::warning("Transaction on [{$connection->getName()}] took {$duration}ms");
});
```

### Queries getting killed during a PlanetScale upgrade

When PlanetScale does a version upgrade it swaps to a new primary, and if you have a query still running on the old one after the grace period, it gets killed with `QueryList.TerminateAll()`.

This one caught us out. From **Laravel v13.40.0** [it's treated as a lost connection](https://github.com/laravel/framework/pull/62270), so Laravel will reconnect and retry the query (as long as you're not in a transaction).

## You need a PlanetScale staging site or POC first

If you're going to do this, I'd say a staging site or a POC is required. It let us run PlanetScale in parity with prod, so we could find most of the stuff above before it was a real problem.

If you're on plain MySQL locally it won't have the same limits, so you won't see any of it until you're running on the real thing.

### Running Vitess locally with Docker

To get around that, we also built a Vitess Docker image, so our whole dev team get the same constraints locally. If you write a query that goes over 100k rows, it blows up on your machine instead of on staging, or worse, prod.

I'd recommend doing the same, especially if there's a few of you working on the app.

## Getting the team on board

It was difficult trying to get some of the team on board, as it took a lot of time to make it work right. But after some perseverance, it really did work out, and it's been super stable.

## Finding slow queries with PlanetScale Insights

Remember having to go and find them ourselves? Not anymore. We now use Spatie's [laravel-sql-commenter](https://github.com/spatie/laravel-sql-commenter) package, which tags every query with where it came from, ie the controller, job, file and line.

PlanetScale's Insights [understands those tags](https://planetscale.com/docs/vitess/monitoring/query-tags), so when a query is heavy it points straight to the class and the line. The insights are a lot deeper in general too, so we can see what the DB is doing with ease.

One thing to note, by default the package adds the logged in user's ID **and email** to your queries. We took the email out and only log the ID, so I'd do the same.

We've also linked up the [PlanetScale MCP](https://planetscale.com/docs/mcp-server) with our own custom skills, so now we can just ask what's slow and where it's coming from. It's easier than ever.

## So, is PlanetScale worth it?

Tbh, it's been life changing.

PlanetScale auto updates MySQL for us with no downtime, so no more asking, and no more prod going down because we asked 😅 We had one replica, now we have 2. And when something is slow, we know exactly where to look. It's just so much better.

So if you've got an old app and you're thinking about it, go for it.. but give yourself plenty of time, and get that staging site up first!

That's all for now folks!
