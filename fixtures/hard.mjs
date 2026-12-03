// 40 projects with every field at its maximum length or in an unpleasant form.
const long = (length, word = 'Wordwithoutspaces') => word.repeat(Math.ceil(length / word.length)).slice(0, length);
const words = (length) => long(length, 'plain words that fill the field ').trim();
const statuses = ['released', 'beta', 'in_development', 'archived', 'constructor', long(60)];

const full = (index) => ({
  id: `item-${index}`,
  name: `Item number ${index}`,
  status: statuses[index % statuses.length],
  status_note: index % 2 ? long(120) : words(120),
  tagline: words(200),
  summary: index % 3 ? words(600) : long(600),
  description: `${words(2000)}\n\n${long(1500)}\n\n${words(2400)}`,
  audience: index % 2 ? long(300) : words(300),
  category: index % 4 ? 'Short category' : long(80),
  tags: ['Same', 'Same', long(50), 'مرحبا', 'Қазақша'],
  license: long(70),
  install: index % 2 ? long(200) : `npm install ${words(120)}`,
  links: [
    { kind: 'site', label: long(100), url: 'https://example.com/a' },
    { kind: 'docs', label: null, url: 'https://example.com/without-label' },
    { kind: 'constructor', label: 'Tab inside protocol', url: 'java\tscript:alert(1)' },
    { kind: 'github', label: 'Data address', url: 'data:text/html,<script>alert(1)</script>' },
    { kind: 'video', label: 'Label without address' },
  ],
  highlights: Array.from({ length: 6 }, (_, i) => ({ value: i % 2 ? '3.32 GB' : long(24), label: long(60) })),
  features: Array.from({ length: 16 }, (_, i) => ({ title: i % 2 ? long(60) : 'Title', text: words(120) })),
  image: ['https://example.com/remote.png', '//example.com/remote.png', 'images/missing.png', 'javascript:alert(1)'][index % 4],
  parent: `item-${(index + 1) % 30}`,
  featured: index % 5 === 0,
  updated: '2026-11-20',
});

const bare = (index) => ({ id: `bare-${index}`, name: `Bare ${index}`, status: 'released', links: [], tags: null, summary: '' });

export default {
  schema: 1,
  company: {
    name: long(60),
    tagline: 'هذه شركة تصنع أدوات بسيطة للجميع',
    about: `${words(700)}\n\n${long(700)}`,
    contact: { email: `${long(60).toLowerCase()}@example.com` },
    links: [{ kind: 'github', label: long(90), url: 'https://example.com' }, { label: 'Bad', url: 'javascript:alert(1)' }],
  },
  projects: [...Array.from({ length: 30 }, (_, i) => full(i)), ...Array.from({ length: 10 }, (_, i) => bare(i))],
};
