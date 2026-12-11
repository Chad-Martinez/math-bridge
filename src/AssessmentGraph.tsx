const graphUrl = import.meta.env.BASE_URL + 'parabola-01.svg';

// Uniform samples of the displayed curve, in left-to-right reading order.
const samples = [5, 0, -3, -4, -3, 0, 5];

export function AssessmentGraph() {
  return (
    <figure className="assessment-graph">
      <img className="graph" src={graphUrl} alt="Upward-opening parabola. Each grid square is one unit. Both branches continue above the grid." />
      <figcaption>
        <details>
          <summary>Read graph coordinates as a table</summary>
          <table>
            <caption>Sample points along the curve, from left to right</caption>
            <thead><tr><th scope="col">x</th><th scope="col">y</th></tr></thead>
            <tbody>{samples.map((y, i) => <tr key={i}><td>{i - 2}</td><td>{y}</td></tr>)}</tbody>
          </table>
        </details>
      </figcaption>
    </figure>
  );
}
