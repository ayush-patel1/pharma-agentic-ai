import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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
  { icon: 'file', index: '01', tag: 'EVIDENCE', title: 'Evidence explorer', text: 'Bring scattered papers into an explorable evidence matrix, with claims linked to the original publications.', route: '/evidence', cta: 'Explore evidence' },
  { icon: 'graph', index: '02', tag: 'NETWORKS', title: 'Molecular target graph', text: 'Explore the relationships between compounds, proteins, pathways and potential research indications.', route: '/graph', cta: 'View target graph' },
  { icon: 'chat', index: '03', tag: 'RESEARCH COPILOT', title: 'Research chat', text: 'Use research chat to investigate your active corpus and inspect citations instead of relying on unsupported answers.', route: '/chat', cta: 'Open research chat' },
]

const faqs = [
  { question: 'Where does the literature come from?', answer: 'NeuroRepurpose AI retrieves biomedical records from PubMed and Europe PMC and uses ranking and deduplication to organize results. You should always inspect the primary source before acting on a finding.' },
  { question: 'What does evidence verification mean?', answer: 'The platform checks whether extracted claims are supported by their attributed passages and flags possible mismatches. This is a research aid, not a guarantee that a study or claim is scientifically correct.' },
  { question: 'Can I bring my own research papers?', answer: 'Yes. The analyzer supports PDF ingestion alongside literature retrieval so you can review research within one workspace.' },
  { question: 'Does it recommend clinical treatment?', answer: 'No. It explores drug-repurposing hypotheses and synthesizes research literature; it does not establish safety, efficacy, clinical protocols, or regulatory approval.' },
]

function FeaturePreview({kind}) {
  return <div className={`nr-feature-preview nr-preview-${kind}`} aria-hidden="true">
    {kind === 'file' ? <>
      <div className="nr-preview-heading"><UiIcon name="file" size={15}/> Evidence matrix</div>
      {['Source publication','Extracted claim','Supporting passage'].map((label,i)=><div className="nr-preview-row" key={label}><span className="nr-preview-number">0{i+1}</span><span>{label}</span><span className="nr-preview-line"/></div>)}
    </> : kind === 'graph' ? <svg viewBox="0 0 300 128" role="presentation">
      <g stroke="#a0bdb1" strokeWidth="1.5" fill="none"><path d="M70 62L150 33 230 62 150 102 70 62M150 33V102M70 62H230"/></g>
      <g fill="#e6f0ea" stroke="#7ba899"><circle cx="70" cy="62" r="22"/><circle cx="230" cy="62" r="22"/><circle cx="150" cy="102" r="18"/></g><circle cx="150" cy="33" r="22" fill="#146b56"/>
      <g fontSize="10" textAnchor="middle" fontWeight="600"><text x="150" y="36" fill="white">Drug</text><text x="70" y="65" fill="#25483e">Target</text><text x="230" y="65" fill="#25483e">Disease</text><text x="150" y="105" fill="#25483e">Gene</text></g>
    </svg> : <>
      <div className="nr-preview-query"><UiIcon name="chat" size={15}/> What evidence supports this finding?</div>
      <div className="nr-preview-response"><span>Source-linked response</span><i/><i/><span className="nr-preview-source">Citation · Review paper</span></div>
    </>}
  </div>
}

export default function HomeImmersive() {
  const navigate = useNavigate()
  const [drug, setDrug] = useState('Metformin')
  const [disease, setDisease] = useState("Alzheimer's")
  const launch = event => {
    event.preventDefault()
    if (!drug.trim()) return
    navigate('/analyzer?' + new URLSearchParams({drug: drug.trim(), disease: disease.trim()}))
  }
  const [openFaq, setOpenFaq] = useState(0)
  const [activeStage, setActiveStage] = useState(0)
  return (
    <div className="nr-home">
      <section className="nr-hero" aria-labelledby="nr-hero-title">
        <div className="nr-hero-halo" aria-hidden="true" />
        <div className="nr-content nr-hero-layout">
          <div className="nr-hero-copy">
            <div className="nr-eyebrow"><span className="nr-eyebrow-line" /> BIOMEDICAL RESEARCH WORKSPACE</div>
            <h1 id="nr-hero-title">New possibilities for<br className="nr-desktop-break"/> <em>existing medicines.</em></h1>
            <p className="nr-hero-lead">Search biomedical literature, compare source-linked claims, and explore drug-repurposing hypotheses with a multi-agent research workflow.</p>
            <div className="nr-hero-actions">
              <Link className="nr-button nr-button-primary" to="/workspace">Open workspace <span aria-hidden="true">→</span></Link>
              <a className="nr-button nr-button-outline" href="#platform">Explore research tools <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <div className="nr-launcher">
            <div className="nr-launcher-bar"><span><UiIcon name="workspace" size={18}/> New investigation</span><span className="nr-launcher-status"><i/> Research workspace</span></div>
            <div className="nr-launcher-body">
              <form className="nr-launcher-form" onSubmit={launch}>
                <span className="nr-kicker">01 / RESEARCH QUESTION</span>
                <h2>What would you like to investigate?</h2>
                <p>Choose a compound and an optional target disease to open the literature analyzer.</p>
                <label htmlFor="nr-drug">Drug or compound</label>
                <input id="nr-drug" value={drug} onChange={e=>setDrug(e.target.value)} placeholder="e.g. Metformin" required />
                <label htmlFor="nr-disease">Target disease <span>Optional</span></label>
                <input id="nr-disease" value={disease} onChange={e=>setDisease(e.target.value)} placeholder="e.g. Alzheimer's" />
                <div className="nr-example-row"><small>Example queries</small><div>{[['Metformin',"Alzheimer’s"],['Rapamycin','Parkinson’s']].map(([d,t])=><button type="button" key={d} onClick={()=>{setDrug(d);setDisease(t)}}>{d}</button>)}</div></div>
                <button className="nr-button nr-button-primary" type="submit" disabled={!drug.trim()}>Open analyzer <span aria-hidden="true">→</span></button>
                <Link className="nr-pdf-link" to="/analyzer?mode=pdf"><UiIcon name="file" size={17}/> Analyze your own PDF <span aria-hidden="true">↗</span></Link>
              </form>
              <MolecularExplorer />
            </div>
            <div className="nr-launcher-foot"><span><UiIcon name="search" size={16}/> PubMed + Europe PMC</span><span><UiIcon name="shield" size={16}/> Research use only</span></div>
          </div>
        </div>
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
            <div><span className="nr-kicker"><span>01 / THE PLATFORM</span></span><h2 id="nr-intro-title">Tools for every stage<br />of <em>research.</em></h2></div>
            <p>Review literature, map molecular relationships, and ask source-linked questions in a connected workspace.</p>
          </div>
          <div className="nr-feature-grid">
            {capabilities.map(feature => (
              <Link to={feature.route} className="nr-feature-card" key={feature.index}>
                <div className="nr-feature-top"><span className="nr-feature-symbol" aria-hidden="true"><UiIcon name={feature.icon} size={27}/></span><span className="nr-feature-index">{feature.index} / 03</span></div>
                <FeaturePreview kind={feature.icon} />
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
          <div className="nr-process-heading"><div><span className="nr-kicker">02 / HOW IT WORKS</span><h2 id="nr-process-title">From question to report.<br /><em>Five research stages.</em></h2></div><p>Specialized agents move a question from discovery to an inspectable research summary, while keeping the human researcher in control.</p></div>
          <div className="nr-process-grid">
            {agents.map((agent, index) => (
              <button type="button" className={`nr-process-card ${activeStage===index ? "is-selected" : ""}`} aria-pressed={activeStage===index} onClick={()=>setActiveStage(index)} key={agent.number}>
                <div className="nr-process-numbers"><span>{agent.number}</span><span aria-hidden="true">{index === agents.length - 1 ? '✓' : '→'}</span></div>
                <span className="nr-process-label">{agent.label}</span>
                <h3>{agent.title}</h3>

              </button>
            ))}
          </div>
          <div className="nr-process-detail" aria-live="polite"><div><span>STAGE {agents[activeStage].number} / 05</span><strong>{agents[activeStage].title}</strong><p>{agents[activeStage].text}</p></div><Link to={["/analyzer","/analyzer","/evidence","/evidence","/reports"][activeStage]}>Explore this stage <UiIcon name="arrow" size={16}/></Link></div>
          <div className="nr-process-footnote"><span className="nr-small-orb" /> Seven underlying workflow nodes cooperate across these five research stages. Verification helps flag gaps; it does not replace expert evaluation.</div>
        </div>
      </section>

      <section className="nr-section nr-spotlight-section" aria-labelledby="nr-spotlight-title">
        <div className="nr-content nr-spotlight-layout">
          <div className="nr-spotlight-copy"><span className="nr-kicker">03 / FROM QUESTION TO CONTEXT</span><h2 id="nr-spotlight-title">Trace each finding <em>to its source.</em></h2><p>Move beyond a wall of search results. See how an investigation unfolds across literature discovery, evidence analysis and an exportable, source-linked report.</p><Link to="/analyzer" className="nr-button nr-button-primary">Launch research analyzer <span aria-hidden="true">→</span></Link></div>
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

      <section className="nr-section nr-faq-section" aria-labelledby="nr-faq-title"><div className="nr-content nr-faq-layout"><div><span className="nr-kicker">04 / GOOD TO KNOW</span><h2 id="nr-faq-title">Research scope <em>& methodology.</em></h2><p>Understand the research scope, where evidence comes from and what the platform can—and cannot—tell you.</p><Link to="/about" className="nr-text-link">Read the methodology →</Link></div><div className="nr-faq-items">{faqs.map((faq, index) => <div className={`nr-faq-item ${openFaq === index ? 'nr-faq-open' : ''}`} key={faq.question}><button type="button" aria-expanded={openFaq === index} aria-controls={`nr-faq-answer-${index}`} onClick={() => setOpenFaq(current => current === index ? -1 : index)}><span>{faq.question}</span><span className="nr-faq-icon" aria-hidden="true">{openFaq === index ? '−' : '+'}</span></button>{openFaq === index && <p id={`nr-faq-answer-${index}`}>{faq.answer}</p>}</div>)}</div></div></section>


    </div>
  )
}
