import { BookOpen } from 'lucide-react'

export default function ExplanationView({ data }) {
  if (!data) {
    return (
      <div className="empty">
        <BookOpen size={26} />
        <p>No explanation yet. Run the explanation step.</p>
      </div>
    )
  }

  const sections = data.sections || []
  const abnormal = data.abnormal_findings_explanation || []
  const glossary = data.glossary || []

  return (
    <div className="view view--prose">
      {data.overview && <p className="overview">{data.overview}</p>}

      {abnormal.length > 0 && (
        <div className="notice notice--warn">
          <h3>Abnormal findings</h3>
          {abnormal.map((item, index) => (
            <p key={index}>
              <strong>{item.test_name}</strong> — {item.explanation}
            </p>
          ))}
        </div>
      )}

      {sections.map((section, index) => (
        <section className="explain-section" key={index}>
          <h3>{section.section_name}</h3>
          {section.description && <p className="muted">{section.description}</p>}

          {section.parameters.map((parameter, pIndex) => (
            <article className="explain-param" key={pIndex}>
              <header>
                <h4>{parameter.test_name}</h4>
                <span className="muted">
                  {parameter.value ?? '—'} {parameter.unit || ''} · ref{' '}
                  {parameter.reference_range || '—'}
                </span>
                <span className="pill pill--idle">{parameter.status}</span>
              </header>
              <p>{parameter.simple_explanation}</p>
              <p className="explain-param__result">
                {parameter.result_explanation}
              </p>
              <p className="muted">{parameter.importance}</p>
            </article>
          ))}
        </section>
      ))}

      {glossary.length > 0 && (
        <section className="explain-section">
          <h3>Glossary</h3>
          <dl className="glossary">
            {glossary.map((item, index) => (
              <div key={index}>
                <dt>{item.term}</dt>
                <dd>{item.meaning}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {data.disclaimer && <p className="disclaimer">{data.disclaimer}</p>}
    </div>
  )
}