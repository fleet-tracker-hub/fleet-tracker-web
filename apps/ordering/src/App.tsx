// Exposed by the federation plugin as 'ordering/App'.
// Consumers render it lazily via `lazyProvider('ordering', 'App')`.
export function App() {
  return (
    <section data-testid="ordering">
      <h1>Hello from ordering</h1>
    </section>
  );
}

export default App;
