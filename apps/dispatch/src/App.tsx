// Exposed by the federation plugin as 'dispatch/App'.
// Consumers render it lazily via `lazyProvider('dispatch', 'App')`.
export function App() {
  return (
    <section data-testid="dispatch">
      <h1>Hello from dispatch</h1>
    </section>
  );
}

export default App;
