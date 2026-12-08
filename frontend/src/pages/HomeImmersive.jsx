import { useState } from 'react'
import { Link } from 'react-router-dom'
import MolecularExplorer from '../components/MolecularExplorer'
import UiIcon from '../components/UiIcon'

const agents = [
  { number: '01', title: 'Research planning', label: 'PLAN', text: 'Turn a question into an evidence-seeking strategy across compounds, pathways and indications.' },
  { number: '02', title: 'Literature retrieval', label: 'DISCOVER', text: 'Search PubMed and Europe PMC, deduplicate papers and combine relevance rankings.' },
  { number: '03', title: 'Evidence intelligence', label: 'ANALYZE', text: 'Extract findings and compare supporting, conflicting and contextual evidence.' },
  { number: '04', title: 'Claim verification', label: 'VERIFY', text: 'Trace claims to quoted passages and flag uncertain or missing support for review.' },
  { number: '05', title: 'Research synthesis', label: 'REPORT', text: 'Surface open research questions and export a source-linked research summary.' },
]

const capabilities = [
  { icon: 'file', index: '01', tag: 'EVIDENCE', title: 'From literature to clarity.', text: 'Bring scattered papers into an explorable evidence matrix, with claims linked to the original publications.', route: '/evidence', cta: 'Explore evidence' },
  { icon: 'graph', index: '02', tag: 'NETWORKS', title: 'Connect the molecular dots.', text: 'Explore the relationships between compounds, proteins, pathways and potential research indications.', route: '/graph', cta: 'View target graph' },
  { icon: 'chat', index: '03', tag: 'RESEARCH COPILOT', title: 'Ask better questions.', text: 'Use research chat to investigate your active corpus and inspect citations instead of relying on unsupported answers.', route: '/chat', cta: 'Open research chat' },
]

const faqs = [
  { question: 'Where does the literature come from?', answer: 'NeuroRepurpose AI retrieves biomedical records from PubMed and Europe PMC and uses ranking and deduplication to organize results. You should always inspect the primary source before acting on a finding.' },
  { question: 'What does evidence verification mean?', answer: 'The platform checks whether extracted claims are supported by their attributed passages and flags possible mismatches. This is a research aid, not a guarantee that a study or claim is scientifically correct.' },
  { question: 'Can I bring my own research papers?', answer: 'Yes. The analyzer supports PDF ingestion alongside literature retrieval so you can review research within one workspace.' },
  { question: 'Does it recommend clinical treatment?', answer: 'No. It explores drug-repurposing hypotheses and synthesizes research literature; it does not establish safety, efficacy, clinical protocols, or regulatory approval.' },
]

export default function HomeImmersive() {
  const [openFaq, setOpenFaq] = useState(0)
  const [activeStage, setActiveStage] = useState(0)
  return (
    <div className="nr-home">
      <section className="nr-hero" aria-labelledby="nr-hero-title">
        <div className="nr-hero-halo" aria-hidden="true" />
        <div className="nr-content nr-hero-layout">
          <div className="nr-hero-copy">
            <div className="nr-eyebrow"><span className="nr-eyebrow-line" /> AI-POWERED BIOMEDICAL RESEARCH <span className="nr-eyebrow-spark"><UiIcon name="atom" size={20}/></span></div>
            <h1 id="nr-hero-title">Discover new possibilities in <em>existing medicines.</em></h1>
            <p className="nr-hero-lead">Find overlooked connections in biomedical literature. Explore drug-repurposing hypotheses with multi-agent AI, source-linked evidence and molecular context—all in one research workspace.</p>
            <div className="nr-hero-actions">
              <Link className="nr-button nr-button-primary" to="/analyzer">Start exploring <span aria-hidden="true">→</span></Link>
              <Link className="nr-button nr-button-outline" to="/workspace">Open workspace <span aria-hidden="true">→</span></Link>
            </div>
            <div className="nr-trust"><div className="nr-trust-icons" aria-hidden="true"><span><UiIcon name="search" size={15}/></span><span><UiIcon name="atom" size={15}/></span><span><UiIcon name="shield" size={15}/></span></div><p>Built for curious minds in biomedical research.<br /><strong>Grounded in papers. Guided by evidence.</strong></p></div>
          </div>
          <MolecularExplorer />
        </div>
        <div className="nr-content nr-source-band"><span className="nr-source-label">RESEARCH, CONNECTED</span><span>PubMed</span><span className="nr-source-cross" aria-hidden="true"><UiIcon name="atom" size={17}/></span><span>Europe PMC</span><span className="nr-source-cross" aria-hidden="true"><UiIcon name="atom" size={17}/></span><span>Evidence intelligence</span><span className="nr-source-cross" aria-hidden="true"><UiIcon name="atom" size={17}/></span><span>Multi-agent AI</span></div>
        <a className="nr-scroll-cue" href="#platform" onClick={event => {
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
          event.preventDefault()
          document.getElementById('platform')?.scrollIntoView({behavior:'smooth'})
          window.history.replaceState(null, '', '#platform')
        }}><span aria-hidden="true">↓</span> Scroll to discover</a>
      </section>

      <section id="platform" className="nr-section nr-intro-section" aria-labelledby="nr-intro-title">
        <div className="nr-content">
          <div className="nr-section-intro">
            <div><span className="nr-kicker"><span>01 / THE PLATFORM</span></span><h2 id="nr-intro-title">Research at the speed <br />of <em>curiosity.</em></h2></div>
            <p>Research is rarely short on information. It is short on connections. NeuroRepurpose AI helps you navigate the literature, investigate the evidence and keep the source within reach.</p>
          </div>
          <div className="nr-feature-grid">
            {capabilities.map(feature => (
              <Link to={feature.route} className="nr-feature-card" key={feature.index}>
                <div className="nr-feature-top"><span className="nr-feature-symbol" aria-hidden="true"><UiIcon name={feature.icon} size={27}/></span><span className="nr-feature-index">{feature.index} / 03</span></div>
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
              <button type="button" className={`nr-process-card ${activeStage===index ? "is-selected" : ""}`} aria-pressed={activeStage===index} onClick={()=>setActiveStage(index)} key={agent.number}>
                <div className="nr-process-numbers"><span>{agent.number}</span><span aria-hidden="true">{index === agents.length - 1 ? '✓' : '→'}</span></div>
                <span className="nr-process-label">{agent.label}</span>
                <h3>{agent.title}</h3>
                <p>{agent.text}</p>
              </button>
            ))}
          </div>
          <div className="nr-process-detail" aria-live="polite"><div><span>STAGE {agents[activeStage].number} / 05</span><strong>{agents[activeStage].title}</strong><p>{agents[activeStage].text}</p></div><Link to={["/analyzer","/analyzer","/evidence","/evidence","/reports"][activeStage]}>Explore this stage <UiIcon name="arrow" size={16}/></Link></div>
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
              <div className="nr-console-bottom"><span>Illustrative workflow, not live analysis</span><Link to="/reports">Explore reports →</Link></div>
            </div>
          </div>
        </div>
      </section>

      <section className="nr-section nr-faq-section" aria-labelledby="nr-faq-title"><div className="nr-content nr-faq-layout"><div><span className="nr-kicker">04 / GOOD TO KNOW</span><h2 id="nr-faq-title">Questions, <em>answered.</em></h2><p>Understand the research scope, where evidence comes from and what the platform can—and cannot—tell you.</p><Link to="/about" className="nr-text-link">Read the methodology →</Link></div><div className="nr-faq-items">{faqs.map((faq, index) => <div className={`nr-faq-item ${openFaq === index ? 'nr-faq-open' : ''}`} key={faq.question}><button type="button" aria-expanded={openFaq === index} aria-controls={`nr-faq-answer-${index}`} onClick={() => setOpenFaq(current => current === index ? -1 : index)}><span>{faq.question}</span><span className="nr-faq-icon" aria-hidden="true">{openFaq === index ? '−' : '+'}</span></button>{openFaq === index && <p id={`nr-faq-answer-${index}`}>{faq.answer}</p>}</div>)}</div></div></section>

      <section className="nr-bottom-cta"><div className="nr-content nr-bottom-inner"><span className="nr-kicker">YOUR NEXT DISCOVERY STARTS WITH A QUESTION</span><h2>Go where the <em>evidence</em> leads.</h2><Link to="/workspace" className="nr-button nr-button-light">Enter the workspace <span aria-hidden="true">→</span></Link><p>For research exploration only. Not medical advice, clinical decision support or evidence of safety and efficacy.</p></div></section>
    </div>
  )
}
