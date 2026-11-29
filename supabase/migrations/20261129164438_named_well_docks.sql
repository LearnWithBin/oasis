create table private.well_dock_labels (
  oasis_id uuid primary key references public.oases(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 24)
);

alter table private.well_dock_labels enable row level security;
revoke all on private.well_dock_labels from public, anon, authenticated;

create function private.get_well_docks()
returns table(slot integer, label text, mine boolean)
language sql stable security definer set search_path = ''
as $$
  select target.student_number, names.label, target.id = viewer.id
  from public.oases as viewer
  join public.classes as viewer_class on viewer_class.id = viewer.class_id
  join public.classes as dock_class
    on dock_class.id = viewer.class_id
    or (viewer_class.slug = 'teacher-test' and dock_class.slug = 'fall-2026')
  join public.oases as target on target.class_id = dock_class.id
  join private.well_dock_labels as names on names.oasis_id = target.id
  where viewer.owner_auth_uid = (select auth.uid())
    and target.student_number between 1 and 5
  order by target.student_number;
$$;

create function public.get_well_docks()
returns table(slot integer, label text, mine boolean)
language sql stable security invoker set search_path = ''
as $$ select * from private.get_well_docks(); $$;

revoke all on function private.get_well_docks(), public.get_well_docks()
  from public, anon, authenticated;
grant execute on function private.get_well_docks(), public.get_well_docks()
  to authenticated;
