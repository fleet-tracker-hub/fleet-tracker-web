// Exposed by the federation plugin as 'map/App'.
// Consumers render it lazily via `lazyProvider('map', 'App')`.
export function App() {
  return (
    <section data-testid="map">
      <h1>Hello from map</h1>
    </section>
  );
}

export default App;
