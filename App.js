const form = document.querySelector('#generator-form');
const results = document.querySelector('#results');

const prospectPool = [
  { site: 'SearchEngineJournal.com', type: 'Industry publication', da: 91, pa: 74, spam: 1 },
  { site: 'HubSpot.com', type: 'Marketing blog', da: 93, pa: 79, spam: 1 },
  { site: 'Ahrefs.com/blog', type: 'SEO blog', da: 90, pa: 72, spam: 1 },
  { site: 'Shopify.com/enterprise', type: 'eCommerce resource', da: 96, pa: 75, spam: 1 },
  { site: 'BigCommerce.com/blog', type: 'eCommerce blog', da: 89, pa: 68, spam: 2 },
  { site: 'Moz.com/blog', type: 'SEO thought leadership', da: 91, pa: 71, spam: 1 },
  { site: 'ContentMarketingInstitute.com', type: 'Content strategy site', da: 84, pa: 65, spam: 2 },
  { site: 'NeilPatel.com/blog', type: 'Growth marketing blog', da: 89, pa: 69, spam: 2 }
];

const intros = [
  'I enjoyed your recent coverage and wanted to share something genuinely useful for your audience.',
  'I am reaching out with a content idea tailored to your readers and current editorial direction.',
  'Your practical approach stood out, so I prepared a contribution concept that complements it naturally.'
];

const valueProps = [
  'The piece focuses on actionable examples, first-party insights, and a clear structure for busy teams.',
  'It includes fresh data points, implementation steps, and references your audience can apply immediately.',
  'It is designed to be educational and non-promotional, with value-first guidance and transparent sources.'
];

const closers = [
  'If useful, I can send an outline and adapt it to your editorial format.',
  'Happy to tailor the angle so it aligns with your content standards and publishing goals.',
  'If this resonates, I can share a concise draft brief for quick review.'
];

function hashText(input) {
  return [...input].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 7);
}

function pickVariant(options, seed, offset) {
  return options[(seed + offset) % options.length];
}

function buildDraft({ prompt, niche, tone, prospect }, index) {
  const seed = hashText(`${prompt}-${prospect.site}-${index}`);
  const intro = pickVariant(intros, seed, 1);
  const value = pickVariant(valueProps, seed, 2);
  const closer = pickVariant(closers, seed, 3);

  const toneLine = {
    Professional: 'I kept this concise and aligned with an editorial-first approach.',
    Friendly: 'I wanted this to feel collaborative, not transactional.',
    'Data-driven': 'I emphasized evidence-backed points and practical metrics.'
  }[tone] || 'I tailored this for natural, reader-focused outreach.';

  return `Hi Editorial Team,\n\n${intro}\n\nBased on your work in ${niche}, I believe a resource around "${prompt}" would fit your audience. ${value}\n\n${toneLine}\n\n${closer}\n\nBest regards,\n[Your Name]`;
}

function renderCard(plan, draft) {
  return `
    <article class="result-card">
      <h3>${plan.site}</h3>
      <p><strong>Type:</strong> ${plan.type}</p>
      <p><strong>DA:</strong> ${plan.da} | <strong>PA:</strong> ${plan.pa} | <strong>Spam Score:</strong> ${plan.spam}%</p>
      <p><strong>Anchor suggestion:</strong> ${plan.anchor}</p>
      <p><strong>Placement idea:</strong> ${plan.placement}</p>
      <pre>${draft}</pre>
    </article>
  `;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const prompt = document.querySelector('#prompt').value.trim();
  const niche = document.querySelector('#niche').value.trim();
  const tone = document.querySelector('#tone').value;
  const count = Number(document.querySelector('#count').value) || 4;

  if (!prompt || !niche) {
    return;
  }

  const seed = hashText(`${prompt}-${niche}`);
  const selected = [...prospectPool]
    .sort((a, b) => (hashText(a.site + seed) % 11) - (hashText(b.site + seed) % 11))
    .slice(0, Math.min(count, prospectPool.length));

  const placementIdeas = [
    'contributor article with practical walkthrough',
    'expert quote round-up with a contextual source link',
    'co-created case study section',
    'resource page inclusion with a unique framework'
  ];

  results.innerHTML = selected
    .map((prospect, index) => {
      const plan = {
        ...prospect,
        anchor: `${niche} ${['guide', 'checklist', 'framework', 'playbook'][index % 4]}`,
        placement: placementIdeas[(seed + index) % placementIdeas.length]
      };
      const draft = buildDraft({ prompt, niche, tone, prospect: plan }, index);
      return renderCard(plan, draft);
    })
    .join('');
});
