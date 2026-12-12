export function FAQ() {
  return (
    <section className="section faq" id="faq">
      <h2>Frequently asked questions</h2>
      {[
        [
          'What does Orbit do?',
          'Orbit helps you plan your day, manage personal tasks and track deadlines.',
        ],
        ['Is Orbit free?', 'Yes. Register for free or try a temporary 24-hour demo.'],
        ['Does it work on mobile?', 'Yes. Open Orbit in your phone browser and sign in.'],
        [
          'Can I recover a deleted task?',
          'Open Trash and choose Restore. Permanently deleted tasks cannot be recovered.',
        ],
        [
          'Can I create my own categories?',
          'Yes. Open Settings to add a category and choose its color and icon.',
        ],
      ].map(([q, a]) => (
        <details key={q} name="faq">
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  )
}
