import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 
                      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return null;
  return createClient(supabaseUrl, supabaseKey);
}

export async function GET(request: NextRequest) {
  try {
    const slug = request.nextUrl.searchParams.get('slug') || 'elianser-esra';
    const supabase = getSupabase();
    if (!supabase) return NextResponse.json({ success: true, wishes: [] });

    const { data, error } = await supabase
      .from('wishes')
      .select('*')
      .eq('invitation_slug', slug)
      .order('created_at', { ascending: false });

    if (error) return NextResponse.json({ success: true, wishes: [] });

    const wishes = data.map((item: any) => ({
      id: item.id,
      name: item.name,
      message: item.message,
      attendance: item.attendance || 'hadir',
      guestCount: item.guest_count || 1,
      createdAt: item.created_at,
    }));

    return NextResponse.json({ success: true, wishes, count: wishes.length });
  } catch {
    return NextResponse.json({ success: true, wishes: [] });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, message, attendance, guestCount, slug } = body;

    if (!name || !attendance) {
      return NextResponse.json({ success: false, error: 'Name and attendance required' }, { status: 400 });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ success: false, error: 'Database not configured' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('wishes')
      .insert({
        name,
        message: message || '',
        attendance,
        guest_count: guestCount || 1,
        invitation_slug: slug || 'elianser-esra',
      })
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, wish: data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
