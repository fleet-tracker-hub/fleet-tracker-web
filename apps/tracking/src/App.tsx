// Exposed by the federation plugin as 'tracking/App'.
// Consumers render it lazily via `lazyProvider('tracking', 'App')`.
export function App() {
  return (
    <section data-testid="tracking">
      <h1>Hello from tracking</h1>
    </section>
  );
}

export default App;
