import type { Metadata } from 'next';
import InstructorProfileClient from './InstructorProfileClient';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function getInstructor(id: string) {
  try {
    const res = await fetch(`${API}/users/${id}/profile`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const j = await res.json();
    return j.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const u = await getInstructor(id);
  if (!u) return { title: 'Instructor', description: 'Meet the instructors teaching on Coursio.' };
  const description = u.headline || (u.bio ? String(u.bio).slice(0, 160) : `Courses by ${u.name} on Coursio.`);
  const images = u.avatar ? [{ url: u.avatar }] : undefined;
  return {
    title: `${u.name} — Instructor`,
    description,
    alternates: { canonical: `/instructors/${id}` },
    openGraph: { title: u.name, description, url: `/instructors/${id}`, type: 'profile', images },
    twitter: { card: 'summary', title: u.name, description },
  };
}

export default function InstructorProfilePage() {
  return <InstructorProfileClient />;
}
