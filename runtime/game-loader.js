const count = 39;
try {
  const chunks = await Promise.all(Array.from({length: count}, async (_, i) => {
    const url = `/runtime/game-${String(i).padStart(2, '0')}.js?v=605`;
    const response = await fetch(url, {cache: 'force-cache'});
    if (!response.ok) throw new Error(`Game module ${i} unavailable: ${response.status}`);
    return response.text();
  }));
  const modulePath = "from '/metro-core-478.js'";
  if (!chunks[0].includes(modulePath)) throw new Error('Game module import was not found');
  chunks[0] = chunks[0].replace(modulePath, `from '${new URL('/metro-core-478.js', location.origin).href}'`);
  const moduleUrl = URL.createObjectURL(new Blob(chunks, {type: 'text/javascript'}));
  try { await import(moduleUrl); }
  finally { URL.revokeObjectURL(moduleUrl); }
} catch (error) {
  console.error('Biscayne Shift game load failed', error);
  window.dispatchEvent(new ErrorEvent('error', {error, message: String(error)}));
}
