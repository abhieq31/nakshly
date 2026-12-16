import "server-only";
import { db } from "../db";

export type MonthPoint = { month: string; ppsf: number; n: number };

/** Median price per sq ft by month (sale) or median rent per sq ft (rent). */
export async function trend(kind: "sale" | "rent", city: string, locality?: string) {
  const q = await db();
  return q<MonthPoint>(
    `select to_char(date_trunc('month', date), 'YYYY-MM') as month,
            percentile_cont(0.5) within group (order by price / carpet_sqft)::float as ppsf, count(*)::int as n
     from transactions where kind = $1 and city = $2 and ($3::text is null or locality = $3) and property_type <> 'plot'
       and date > now() - interval '24 months'
     group by 1 order by 1`,
    [kind, city, locality ?? null],
  );
}

export type LocalityStat = {
  locality: string;
  sale_ppsf: number | null;
  rent_ppsf: number | null;
  sales: number;
  rents: number;
  yoy: number | null;
  active_sale: number;
  active_rent: number;
};

export async function localityStats(city: string) {
  const q = await db();
  return q<LocalityStat>(
    `with tx as (
       select locality, kind, price / carpet_sqft as ppsf, date
       from transactions
       where city = $1 and property_type <> 'plot' and carpet_sqft > 0
     ),
     agg as (
       select locality,
         percentile_cont(0.5) within group (order by ppsf) filter (where kind = 'sale' and date > now() - interval '6 months') as sale_ppsf,
         percentile_cont(0.5) within group (order by ppsf) filter (where kind = 'rent' and date > now() - interval '6 months') as rent_ppsf,
         percentile_cont(0.5) within group (order by ppsf) filter (where kind = 'sale' and date between now() - interval '18 months' and now() - interval '12 months') as sale_prev,
         count(*) filter (where kind = 'sale')::int as sales,
         count(*) filter (where kind = 'rent')::int as rents
       from tx group by locality
     ),
     act as (
       select locality,
         count(*) filter (where listing_type = 'sale')::int as active_sale,
         count(*) filter (where listing_type = 'rent')::int as active_rent
       from properties where city = $1 and status = 'active' group by locality
     )
     select a.locality,
       a.sale_ppsf::float as sale_ppsf,
       a.rent_ppsf::float as rent_ppsf,
       a.sales, a.rents,
       (a.sale_ppsf / nullif(a.sale_prev, 0) - 1)::float as yoy,
       coalesce(p.active_sale, 0) as active_sale,
       coalesce(p.active_rent, 0) as active_rent
     from agg a left join act p using (locality)
     order by a.sale_ppsf desc nulls last`,
    [city],
  );
}

export type CityStat = { city: string; sale_ppsf: number | null; rent_ppsf: number | null; active_sale: number; active_rent: number; yoy: number | null };

export async function cityStats() {
  const q = await db();
  return q<CityStat>(
    `with sale as (
       select city,
         percentile_cont(0.5) within group (order by price / carpet_sqft) filter (where date > now() - interval '6 months') as sale_ppsf,
         percentile_cont(0.5) within group (order by price / carpet_sqft) filter (where date between now() - interval '18 months' and now() - interval '12 months') as sale_prev
       from transactions
       where kind = 'sale' and property_type <> 'plot' and carpet_sqft > 0
       group by city
     ),
     rent as (
       select city,
         percentile_cont(0.5) within group (order by price / carpet_sqft) filter (where date > now() - interval '6 months') as rent_ppsf
       from transactions
       where kind = 'rent' and property_type <> 'plot' and carpet_sqft > 0
       group by city
     ),
     active as (
       select city,
         count(*) filter (where listing_type = 'sale')::int as active_sale,
         count(*) filter (where listing_type = 'rent')::int as active_rent
       from properties where status = 'active' group by city
     )
     select c.city,
       s.sale_ppsf::float as sale_ppsf,
       r.rent_ppsf::float as rent_ppsf,
       coalesce(a.active_sale, 0) as active_sale,
       coalesce(a.active_rent, 0) as active_rent,
       (s.sale_ppsf / nullif(s.sale_prev, 0) - 1)::float as yoy
     from (select distinct city from properties) c
     left join sale s on s.city = c.city
     left join rent r on r.city = c.city
     left join active a on a.city = c.city
     order by active_sale desc`,
  );
}

export async function cityCounts() {
  const q = await db();
  return q<{ city: string; sale: number; rent: number }>(
    `select city, count(*) filter (where listing_type = 'sale')::int as sale, count(*) filter (where listing_type = 'rent')::int as rent
     from properties where status = 'active' group by city`,
  );
}
