import { exampleComponent } from "../examples/index.ts";
import { homeHead, useHead } from "../lib/meta.ts";
import { href } from "../lib/router.ts";
import { ExampleIndex } from "./ExamplesPage.tsx";

const points = [
  {
    title: "Issues are data",
    text: "Invalid data never throws. An issue has a code, a path, params and a message, so you can show it on a field, translate it or send it from an API.",
  },
  {
    title: "The output is parsed",
    text: "Trimmed strings, numbers and dates from form inputs, defaults filled in, unknown keys removed. The input and output types are inferred.",
  },
  {
    title: "One schema on both sides",
    text: "The browser and the server import the same schema. Async rules can be cancelled and are limited in how many run at once.",
  },
  {
    title: "It works with what you have",
    text: "JSON Schema and OpenAPI in both directions, Standard Schema for form libraries, messages in English and Serbian.",
  },
];

export const HomePage = () => {
  const Playground = exampleComponent("single-value");

  useHead(homeHead);

  return (
    <article className="home">
      <header className="hero">
        <h1>Type-safe validation for forms and APIs.</h1>
        <p className="lead">
          Write a schema once and use it in the browser and on the server. Valid
          data comes back parsed and typed. Invalid data comes back as a list of
          issues, and nothing throws.
        </p>
        <p className="hero-actions">
          <a className="button" href={href("/docs/getting-started")}>
            Get started
          </a>
          <a className="button-plain" href={href("/examples")}>
            See the examples
          </a>
        </p>
      </header>

      <p className="hero-try">
        Try it: change the value. The result shows the parsed output, or a list
        of issues.
      </p>
      <Playground />

      <section className="home-section" aria-labelledby="home-points">
        <h2 id="home-points">What you get</h2>
        <dl className="points">
          {points.map((point) => (
            <div key={point.title}>
              <dt>{point.title}</dt>
              <dd>{point.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="home-section">
        <h2>Examples</h2>
        <p>
          Working forms, from a login to a multi-step application, each with its
          code. New here? Start with{" "}
          <a href={href("/docs/getting-started")}>Getting started</a>.
        </p>
        <ExampleIndex />
      </section>
    </article>
  );
};
