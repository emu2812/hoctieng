-- Bang nhan bao cao phien tro chuyen AI (web IELTS).
-- Chay trong Supabase Dashboard > SQL Editor, project buejrmnxdwzbnoqgvcpi.
-- Helper hien tai khong tao duoc bang (chi deploy duoc ai-tutor/pronounce + quan ly secret),
-- nen buoc nay lam tren dashboard.
-- Chi luu toi thieu: user_id, thoi diem bao cao, thoi diem phien, ly do, ghi chu ngan.
-- KHONG luu transcript, audio, video.
create table if not exists public.chat_reports (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  reported_at timestamptz not null default now(),
  session_started_at timestamptz,
  reason text not null check (char_length(reason) <= 200),
  note text check (note is null or char_length(note) <= 500)
);

alter table public.chat_reports enable row level security;

-- Khong tao policy cho nguoi dung thuong: chi ham chat-report (service_role) moi ghi;
-- nguoi dung an danh hay da dang nhap deu khong doc truc tiep duoc bao cao cua nguoi khac.
-- Bui doc bao cao trong Dashboard > Table Editor (quyen chu project, vuot RLS):
-- https://supabase.com/dashboard/project/buejrmnxdwzbnoqgvcpi/editor

create index if not exists chat_reports_reported_at_idx
  on public.chat_reports (reported_at desc);
