/**
 * In-browser stand-in for the Supabase client, used only by the public web
 * demo (EXPO_PUBLIC_DEMO=1). Every person here is fictional. Nothing leaves
 * the visitor's browser, and a page reload resets everything.
 */
export const isDemo = process.env.EXPO_PUBLIC_DEMO === '1';

export const DEMO_USER_ID = 'demo-you';

type Row = Record<string, unknown>;

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

function person(
  id: string,
  name: string,
  city: string,
  country_code: string,
  lat: number,
  lng: number,
  role: string,
  offer_category: string | null,
  offer_text: string,
  skills: string[],
  current_ask = ''
): Row {
  return {
    id, name, city, country_code, lat, lng, role, offer_category, offer_text, skills, current_ask,
    bio: '',
    hometown_city: city, hometown_country_code: country_code, hometown_lat: lat, hometown_lng: lng,
    is_demo: true,
    photo_url: null,
    social_links: {},
    created_at: daysAgo(200),
    updated_at: daysAgo(5),
  };
}

function seed(): Record<string, Row[]> {
  const message = (id: string, from: string, to: string, body: string, days: number, read = true): Row => ({
    id, from_user_id: from, to_user_id: to, body, kind: 'message',
    created_at: daysAgo(days), read_at: read ? daysAgo(days) : null,
  });
  const ask = (id: string, user_id: string, category: string, need_text: string, days: number): Row => ({
    id, user_id, category, need_text, created_at: daysAgo(days),
  });

  return {
    profiles: [
      person(DEMO_USER_ID, 'Demo Visitor', 'New York, United States', 'us', 40.71, -74.01, 'Exploring the demo', 'job',
        'Can review your CV and share hiring tips.', ['CV review', 'Hiring', 'Interview prep']),
      person('demo-dana', 'Dana Osei', 'Lima, Peru', 'pe', -12.05, -77.04, 'Banking', 'connection',
        'Can introduce you to hiring managers at banks in Peru.', ['Banking', 'Hiring intros', 'Fintech']),
      person('demo-marco', 'Marco Téllez', 'Mexico City, Mexico', 'mx', 19.43, -99.13, 'Startup founder', 'job',
        'Happy to talk through early fundraising and hiring your first ten.', ['Fundraising', 'Early hiring', 'Go-to-market']),
      person('demo-priya', 'Priya Nair', 'Singapore', 'sg', 1.35, 103.82, 'Product manager', 'job',
        'Mentoring people who move from consulting into product roles.', ['Product mentorship', 'Career switches', 'Interview prep']),
      person('demo-jonas', 'Jonas Weber', 'Berlin, Germany', 'de', 52.52, 13.4, 'Engineering lead', 'job',
        'Can review your technical setup or run a practice interview for jobs in Berlin.', ['Infrastructure', 'Interview practice', 'Engineering hiring']),
      person('demo-amara', 'Amara Diallo', 'Dakar, Senegal', 'sn', 14.72, -17.47, 'Wealth management', 'other',
        'Personal finance guidance from ten years in banking.', ['Personal finance', 'Savings planning', 'Banking']),
      person('demo-felipe', 'Felipe Arango', 'Bogotá, Colombia', 'co', 4.71, -74.07, 'Runs walking tours', 'travel',
        'Knows Bogotá well. A good local guide for a first trip or a relocation.', ['Travel tips', 'Relocation', 'City tours']),
      person('demo-lena', 'Lena Fischer', 'Boston, United States', 'us', 42.36, -71.06, 'Physiotherapist', 'health',
        'Can help you find a good doctor or clinic in a new city.', ['Health', 'Running', 'Wellness']),
      person('demo-noa', 'Noa Barak', 'Tel Aviv, Israel', 'il', 32.08, 34.78, 'Cyber security analyst', 'connection',
        'Can make an intro to people in cyber security startups.', ['Cyber security', 'Network', 'Startups']),
      person('demo-kenji', 'Kenji Mori', 'Tokyo, Japan', 'jp', 35.68, 139.69, 'Architect', 'friend',
        'New in Tokyo? Join my friends for a run or a social dinner.', ['Running buddy', 'Social', 'Design']),
      person('demo-sofia', 'Sofia Lind', 'London, United Kingdom', 'gb', 51.51, -0.13, 'Marketing lead', 'connection',
        'Can connect you with marketing people in London.', ['Marketing', 'Network', 'Brand strategy']),
    ],
    messages: [
      message('m1', DEMO_USER_ID, 'demo-priya', 'Hi Priya, I want to move into product. Could you help me prepare?', 3),
      message('m2', 'demo-priya', DEMO_USER_ID, 'Of course. Send me the role and we can do a practice interview.', 2, false),
      message('m3', 'demo-felipe', DEMO_USER_ID, 'Let me know when you land in Bogotá, I will show you around.', 20),
      message('m4', DEMO_USER_ID, 'demo-jonas', 'Thanks for the interview practice, it helped a lot.', 130),
    ],
    asks: [
      ask('a1', 'demo-marco', 'job', 'I need tips on hiring my first salesperson.', 1),
      ask('a2', 'demo-noa', 'job', 'Looking for someone to review my CV before an interview.', 2),
      ask('a3', 'demo-kenji', 'travel', 'First time in New York, what should I not miss?', 4),
    ],
    ratings: [
      { id: 'r1', rater_id: 'demo-jonas', rated_id: DEMO_USER_ID, stars: 5, feedback_tag: 'quick_helpful', created_at: daysAgo(90), updated_at: daysAgo(90) },
    ],
    blocks: [],
    reports: [],
    push_tokens: [],
  };
}

class DemoQuery implements PromiseLike<{ data: unknown; error: null }> {
  private filters: ((row: Row) => boolean)[] = [];
  private sort: { column: string; ascending: boolean } | null = null;
  private one = false;
  private action: 'select' | 'insert' | 'update' | 'delete' | 'upsert' = 'select';
  private values: Row = {};
  private conflict: string[] = [];

  constructor(private db: Record<string, Row[]>, private table: string) {}

  select() { return this; }
  insert(values: Row) { this.action = 'insert'; this.values = values; return this; }
  update(values: Row) { this.action = 'update'; this.values = values; return this; }
  delete() { this.action = 'delete'; return this; }
  upsert(values: Row, options?: { onConflict?: string }) {
    this.action = 'upsert';
    this.values = values;
    this.conflict = options?.onConflict?.split(',') ?? ['id'];
    return this;
  }
  eq(column: string, value: unknown) { this.filters.push((row) => row[column] === value); return this; }
  neq(column: string, value: unknown) { this.filters.push((row) => row[column] !== value); return this; }
  is(column: string, value: unknown) { this.filters.push((row) => (row[column] ?? null) === value); return this; }
  /** Supports the two shapes lib/api.ts uses: "a.eq.x,b.eq.y" and "and(a.eq.x,b.eq.y),and(...)". */
  or(expression: string) {
    const groups = expression.includes('and(')
      ? [...expression.matchAll(/and\(([^)]*)\)/g)].map((match) => match[1].split(','))
      : expression.split(',').map((part) => [part]);
    const tests = groups.map((group) => group.map((part) => part.split('.eq.')));
    this.filters.push((row) => tests.some((group) => group.every(([column, value]) => row[column] === value)));
    return this;
  }
  order(column: string, options?: { ascending?: boolean }) {
    this.sort = { column, ascending: options?.ascending ?? true };
    return this;
  }
  single() { this.one = true; return this; }
  maybeSingle() { this.one = true; return this; }

  private run(): Row[] {
    const rows = (this.db[this.table] ??= []);
    const matches = (row: Row) => this.filters.every((test) => test(row));
    const create = () => {
      const now = new Date().toISOString();
      const row: Row = { id: `demo-${Math.random().toString(36).slice(2)}`, created_at: now, updated_at: now, read_at: null, ...this.values };
      rows.push(row);
      return [row];
    };

    if (this.action === 'insert') return create();
    if (this.action === 'upsert') {
      const existing = rows.find((row) => this.conflict.every((column) => row[column] === this.values[column]));
      return existing ? [Object.assign(existing, this.values)] : create();
    }
    if (this.action === 'delete') {
      this.db[this.table] = rows.filter((row) => !matches(row));
      return [];
    }
    const found = rows.filter(matches);
    if (this.action === 'update') found.forEach((row) => Object.assign(row, this.values));
    if (this.sort) {
      const { column, ascending } = this.sort;
      found.sort((a, b) => String(a[column]).localeCompare(String(b[column])) * (ascending ? 1 : -1));
    }
    return found;
  }

  then<A = { data: unknown; error: null }, B = never>(
    resolve?: ((value: { data: unknown; error: null }) => A | PromiseLike<A>) | null,
    reject?: ((reason: unknown) => B | PromiseLike<B>) | null
  ): PromiseLike<A | B> {
    return Promise.resolve()
      .then(() => {
        const rows = this.run().map((row) => ({ ...row }));
        return { data: this.one ? (rows[0] ?? null) : rows, error: null };
      })
      .then(resolve, reject);
  }
}

export function createDemoClient() {
  const db = seed();
  const session = { access_token: 'demo', user: { id: DEMO_USER_ID, email: 'visitor@example.com' } };
  const channel = { on: () => channel, subscribe: () => channel };

  return {
    from: (table: string) => new DemoQuery(db, table),
    rpc: async () => ({ data: true, error: null }),
    functions: { invoke: async () => ({ data: null, error: null }) },
    channel: () => channel,
    removeChannel: async () => 'ok',
    storage: {
      from: () => {
        return {
          upload: async (_path: string, body: ArrayBuffer, options?: { contentType?: string }) => {
            uploaded = URL.createObjectURL(new Blob([body], { type: options?.contentType }));
            return { data: null, error: null };
          },
          getPublicUrl: () => ({ data: { publicUrl: uploaded } }),
          remove: async () => ({ data: null, error: null }),
        };
      },
    },
    auth: {
      getSession: async () => ({ data: { session }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signInWithPassword: async () => ({ error: null }),
      signUp: async () => ({ error: null }),
      signOut: async () => ({ error: null }),
    },
  };
}

let uploaded = '';

const DEMO_CITIES: [string, number, number, string][] = [
  ['Austin, Texas, United States', 30.27, -97.74, 'us'],
  ['Berlin, Germany', 52.52, 13.4, 'de'],
  ['Bogotá, Colombia', 4.71, -74.07, 'co'],
  ['Boston, Massachusetts, United States', 42.36, -71.06, 'us'],
  ['Denver, Colorado, United States', 39.74, -104.99, 'us'],
  ['London, United Kingdom', 51.51, -0.13, 'gb'],
  ['New York, United States', 40.71, -74.01, 'us'],
  ['Paris, France', 48.86, 2.35, 'fr'],
  ['San Francisco, California, United States', 37.77, -122.42, 'us'],
  ['Singapore', 1.35, 103.82, 'sg'],
  ['Tel Aviv, Israel', 32.08, 34.78, 'il'],
  ['Tokyo, Japan', 35.68, 139.69, 'jp'],
  ['Washington, DC, United States', 38.91, -77.04, 'us'],
];

export function searchDemoCities(query: string) {
  const text = query.trim().toLowerCase();
  return DEMO_CITIES.filter(([label]) => text && label.toLowerCase().includes(text)).map(
    ([label, lat, lng, countryCode]) => ({ id: label, label, lat, lng, countryCode })
  );
}
