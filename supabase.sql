-- Кофе хандивын дэмжигчдийн хүснэгт.
-- Supabase → SQL Editor → New query → энэ файлыг бүтнээр нь хуулж Run дарна.
-- Дахин ажиллуулахад алдаа гарахгүй.

create table if not exists public.supporters (
  id bigint generated always as identity primary key,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  message text not null default '' check (char_length(message) <= 200),
  cups int not null check (cups in (1, 2, 4)),
  created_at timestamptz not null default now()
);

-- RLS: зочид зөвхөн уншиж, шинээр нэмж чадна. Засах, устгах боломжгүй.
alter table public.supporters enable row level security;

revoke all on public.supporters from anon, authenticated;
grant select on public.supporters to anon, authenticated;
grant insert (name, message, cups) on public.supporters to anon, authenticated;

drop policy if exists "Хүн бүр харна" on public.supporters;
create policy "Хүн бүр харна" on public.supporters
  for select to anon, authenticated using (true);

drop policy if exists "Хүн бүр нэмнэ" on public.supporters;
create policy "Хүн бүр нэмнэ" on public.supporters
  for insert to anon, authenticated
  with check (cups in (1, 2, 4) and char_length(btrim(name)) between 1 and 40);

-- Шалгах: доорх мөр 0 буцаавал хүснэгт бэлэн.
select count(*) from public.supporters;
