-- יצירת טבלת tasks
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'needs_approval', 'done')),
  tags text[] not null default '{}',
  position int not null default 0,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

-- אינדקסים
create index if not exists tasks_status_idx on tasks (status);
create index if not exists tasks_position_idx on tasks (position);

-- RLS פתוחה (שימוש אישי - החלטה מודעת)
alter table tasks enable row level security;

create policy "allow all for anon"
  on tasks for all
  to anon
  using (true)
  with check (true);
