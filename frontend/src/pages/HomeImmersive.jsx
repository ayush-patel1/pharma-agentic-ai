import { useState } from 'react'
import { Link } from 'react-router-dom'

const agents = [
  { number: '01', title: 'Research planning', label: 'PLAN', text: 'Turn a question into an evidence-seeking strategy across compounds, pathways and indications.' },
  { number: '02', title: 'Literature retrieval', label: 'DISCOVER', text: 'Search PubMed and Europe PMC, deduplicate papers and combine relevance rankings.' },
  { number: '03', title: 'Evidence intelligence', label: 'ANALYZE', text: 'Extract findings and compare supporting, conflicting and contextual evidence.' },
  { number: '04', title: 'Claim verification', label: 'VERIFY', text: 'Trace claims to quoted passages and flag uncertain or missing support for review.' },
  { number: '05', title: 'Research synthesis', label: 'REPORT', text: 'Surface open research questions and export a source-linked research summary.' },
]

const capabilities = [
  { icon: '◇', index: '01', tag: 'EVIDENCE', title: 'From literature to clarity.', text: 'Bring scattered papers into an explorable evidence matrix, with claims linked to the original publications.', route: '/evidence', cta: 'Explore evidence' },
  { icon: '⌘', index: '02', tag: 'NETWORKS', title: 'Connect the molecular dots.', text: 'Explore the relationships between compounds, proteins, pathways and potential research indications.', route: '/graph', cta: 'View target graph' },
  { icon: '✳', index: '03', tag: 'RESEARCH COPILOT', title: 'Ask better questions.', text: 'Use research chat to investigate your active corpus and inspect citations instead of relying on unsupported answers.', route: '/chat', cta: 'Open research chat' },
]

const faqs = [
  { question: 'Where does the literature come from?', answer: 'NeuroRepurpose AI retrieves biomedical records from PubMed and Europe PMC and uses ranking and deduplication to organize results. You should always inspect the primary source before acting on a finding.' },
  { question: 'What does evidence verification mean?', answer: 'The platform checks whether extracted claims are supported by their attributed passages and flags possible mismatches. This is a research aid, not a guarantee that a study or claim is scientifically correct.' },
  { question: 'Can I bring my own research papers?', answer: 'Yes. The analyzer supports PDF ingestion alongside literature retrieval so you can review research within one workspace.' },
  { question: 'Does it recommend clinical treatment?', answer: 'No. It explores drug-repurposing hypotheses and synthesizes research literature; it does not establish safety, efficacy, clinical protocols, or regulatory approval.' },
]

const rungs = Array.from({ length: 17 }, (_, i) => i)

function MolecularScene() {
  const [paused, setPaused] = useState(false)
  return (
    <div className={`nr-scene ${paused ? 'nr-scene-paused' : ''}`}>
      <div className="nr-scene-header">
        <span className="nr-scene-heading"><span className="nr-live-dot" /> MOLECULAR EXPLORER</span>
        <button type="button" className="nr-motion-toggle" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play molecule animation' : 'Pause molecule animation'}>{paused ? '▶ Play' : 'Ⅱ Pause'}</button>
      </div>
      <div className="nr-viewport" role="img" aria-label="Decorative rotating three-dimensional DNA-inspired molecular structure. This is a conceptual visualization, not a scientific model.">
        <div className="nr-grid-floor" />
        <div className="nr-orbit nr-orbit-a" />
        <div className="nr-orbit nr-orbit-b" />
        <div className="nr-orbit nr-orbit-c" />
        <div className="nr-ambient nr-ambient-a" />
        <div className="nr-ambient nr-ambient-b" />
        <div className="nr-helix-shell">
          <div className="nr-helix">
            {rungs.map(i => (
              <div className="nr-rung" key={i} style={{ top: `${7 + i * 5.35}%`, transform: `translateX(-50%) rotateY(${i * 36}deg)` }}>
                <span className="nr-atom nr-atom-left" />
                <span className="nr-bond" />
                <span className="nr-atom nr-atom-right" />
              </div>
            ))}
          </div>
        </div>
        <div className="nr-float-label nr-float-top"><span className="nr-label-icon">✧</span><span>Target mapping <small>MOLECULAR CONTEXT</small></span></div>
        <div className="nr-float-label nr-float-bottom"><span className="nr-label-icon nr-label-mint">◎</span><span>Evidence linked <small>TRACEABLE SOURCES</small></span></div>
        <div className="nr-coordinate nr-coordinate-left">X  /  0.246</div>
        <div className="nr-coordinate nr-coordinate-right">Y  /  0.812</div>
      </div>
      <div className="nr-scene-footer"><span><span className="nr-live-dot" /> CONCEPT VISUALIZATION</span><span>INTERACTIVE 3D / DNA</span></div>
    </div>
  )
}

export default function HomeImmersive() {
  const [openFaq, setOpenFaq] = useState(0)
  return (
    <div className="nr-home">
      <section className="nr-hero" aria-labelledby="nr-hero-title">
        <div className="nr-hero-halo" aria-hidden="true" />
        <div className="nr-content nr-hero-layout">
          <div className="nr-hero-copy">
            <div className="nr-eyebrow"><span className="nr-eyebrow-line" /> AI-POWERED BIOMEDICAL RESEARCH <span className="nr-eyebrow-spark">✳</span></div>
            <h1 id="nr-hero-title">A new lens on <em>what medicine</em> could become.</h1>
            <p className="nr-hero-lead">Find overlooked connections in biomedical literature. Explore drug-repurposing hypotheses with multi-agent AI, source-linked evidence and molecular context—all in one research workspace.</p>
            <div className="nr-hero-actions">
              <Link className="nr-button nr-button-primary" to="/analyzer">Start exploring <span aria-hidden="true">→</span></Link>
              <Link className="nr-button nr-button-outline" to="/workspace">Open workspace <span aria-hidden="true">→</span></Link>
            </div>
            <div className="nr-trust"><div className="nr-trust-icons" aria-hidden="true"><span>⌕</span><span>◎</span><span>✧</span></div><p>Built for curious minds in biomedical research.<br /><strong>Grounded in papers. Guided by evidence.</strong></p></div>
          </div>
          <MolecularScene />
        </div>
        <div className="nr-content nr-source-band"><span className="nr-source-label">RESEARCH, CONNECTED</span><span>PubMed</span><span className="nr-source-cross">✳</span><span>Europe PMC</span><span className="nr-source-cross">✳</span><span>Evidence intelligence</span><span className="nr-source-cross">✳</span><span>Multi-agent AI</span></div>
      </section>

      <section className="nr-section nr-intro-section" aria-labelledby="nr-intro-title">
        <div className="nr-content">
          <div className="nr-section-intro">
            <div><span className="nr-kicker"><span>01 / THE PLATFORM</span></span><h2 id="nr-intro-title">Research at the speed <br />of <em>curiosity.</em></h2></div>
            <p>Research is rarely short on information. It is short on connections. NeuroRepurpose AI helps you navigate the literature, investigate the evidence and keep the source within reach.</p>
          </div>
          <div className="nr-feature-grid">
            {capabilities.map(feature => (
              <Link to={feature.route} className="nr-feature-card" key={feature.index}>
                <div className="nr-feature-top"><span className="nr-feature-symbol" aria-hidden="true">{feature.icon}</span><span className="nr-feature-index">{feature.index} / 03</span></div>
                <span className="nr-feature-tag">{feature.tag}</span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
                <span className="nr-feature-link">{feature.cta} <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="nr-section nr-process-section" aria-labelledby="nr-process-title">
        <div className="nr-content">
          <div className="nr-process-heading"><div><span className="nr-kicker">02 / HOW IT WORKS</span><h2 id="nr-process-title">A research team.<br /><em>Built into your workflow.</em></h2></div><p>Specialized agents move a question from discovery to an inspectable research summary, while keeping the human researcher in control.</p></div>
          <div className="nr-process-grid">
            {agents.map((agent, index) => (
              <div className="nr-process-card" key={agent.number}>
                <div className="nr-process-numbers"><span>{agent.number}</span><span aria-hidden="true">{index === agents.length - 1 ? '✓' : '→'}</span></div>
                <span className="nr-process-label">{agent.label}</span>
                <h3>{agent.title}</h3>
                <p>{agent.text}</p>
              </div>
            ))}
          </div>
          <div className="nr-process-footnote"><span className="nr-small-orb" /> Seven underlying workflow nodes cooperate across these five research stages. Verification helps flag gaps; it does not replace expert evaluation.</div>
        </div>
      </section>

      <section className="nr-section nr-spotlight-section" aria-labelledby="nr-spotlight-title">
        <div className="nr-content nr-spotlight-layout">
          <div className="nr-spotlight-copy"><span className="nr-kicker">03 / FROM QUESTION TO CONTEXT</span><h2 id="nr-spotlight-title">Follow the evidence. <em>Not the hype.</em></h2><p>Move beyond a wall of search results. See how an investigation unfolds across literature discovery, evidence analysis and an exportable, source-linked report.</p><Link to="/analyzer" className="nr-button nr-button-primary">Launch research analyzer <span aria-hidden="true">→</span></Link></div>
          <div className="nr-console" aria-label="Illustrative research workflow preview">
            <div className="nr-console-top"><div className="nr-console-lights" aria-hidden="true"><i /><i /><i /></div><span>RESEARCH / WORKFLOW PREVIEW</span><span className="nr-console-stars">✦</span></div>
            <div className="nr-console-body">
              <div className="nr-console-query"><small>EXAMPLE RESEARCH QUESTION</small><strong>How might a known compound interact with an underexplored molecular pathway?</strong></div>
              <div className="nr-console-timeline">
                <div><span className="nr-timeline-mark">01</span><span><strong>Explore the literature</strong><small>PubMed + Europe PMC retrieval</small></span><span className="nr-timeline-tag">SEARCH</span></div>
                <div><span className="nr-timeline-mark">02</span><span><strong>Compare study findings</strong><small>Claims, citations and contradictions</small></span><span className="nr-timeline-tag">REVIEW</span></div>
                <div><span className="nr-timeline-mark">03</span><span><strong>Identify knowledge gaps</strong><small>Follow-up questions and synthesis</small></span><span className="nr-timeline-tag">DISCOVER</span></div>
              </div>
              <div className="nr-console-bottom"><span>✳ Illustrative workflow, not live analysis</span><Link to="/reports">Explore reports →</Link></div>
            </div>
          </div>
        </div>
      </section>

      <section className="nr-section nr-faq-section" aria-labelledby="nr-faq-title"><div className="nr-content nr-faq-layout"><div><span className="nr-kicker">04 / GOOD TO KNOW</span><h2 id="nr-faq-title">Questions, <em>answered.</em></h2><p>Understand the research scope, where evidence comes from and what the platform can—and cannot—tell you.</p><Link to="/about" className="nr-text-link">Read the methodology →</Link></div><div className="nr-faq-items">{faqs.map((faq, index) => <div className={`nr-faq-item ${openFaq === index ? 'nr-faq-open' : ''}`} key={faq.question}><button type="button" aria-expanded={openFaq === index} aria-controls={`nr-faq-answer-${index}`} onClick={() => setOpenFaq(current => current === index ? -1 : index)}><span>{faq.question}</span><span className="nr-faq-icon" aria-hidden="true">{openFaq === index ? '−' : '+'}</span></button>{openFaq === index && <p id={`nr-faq-answer-${index}`}>{faq.answer}</p>}</div>)}</div></div></section>

      <section className="nr-bottom-cta"><div className="nr-content nr-bottom-inner"><span className="nr-kicker">YOUR NEXT DISCOVERY STARTS WITH A QUESTION</span><h2>Go where the <em>evidence</em> leads.</h2><Link to="/workspace" className="nr-button nr-button-light">Enter the workspace <span aria-hidden="true">→</span></Link><p>For research exploration only. Not medical advice, clinical decision support or evidence of safety and efficacy.</p></div></section>
    </div>
  )
}
