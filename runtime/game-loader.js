const count = 43;
try {
  const chunks = await Promise.all(Array.from({length: count}, async (_, i) => {
    const url = `/runtime/game-${String(i).padStart(2, '0')}.js?v=610`;
    const response = await fetch(url, {cache: 'force-cache'});
    if (!response.ok) throw new Error(`Game module ${i} unavailable: ${response.status}`);
    return response.text();
  }));
  const spreadOld = "if(spacing<200)continue;const score=Math.min(spacing,720)-network*.32+q.rank*18;";
  const spreadNew = "const minSpread=centers.length<2?690:centers.length<11?510:405;if(spacing<minSpread)continue;const score=Math.min(spacing,1180)-network*.2+q.rank*18;";
  if (!chunks[4].includes(spreadOld)) throw new Error('Miami settlement spacing hook was not found');
  chunks[4] = chunks[4].replace(spreadOld, spreadNew);
  const playerRefresh = chunks.pop();
  const fleetRefresh = chunks.pop();
  if (!playerRefresh.includes('const freshBaseApplyTaxi610')) throw new Error('v610 player module unavailable');
  if (!fleetRefresh.includes('function freshCar610')) throw new Error('v610 fleet module unavailable');
  const cockpitRefresh = chunks.pop();
  if (!cockpitRefresh.includes('const metroTrafficCabinBase609')) throw new Error('v609 cockpit module unavailable');
  const roadVehicleRefresh = chunks.pop();
  if (!roadVehicleRefresh.includes('function metroRefreshVehicle608')) throw new Error('v608 refresh module unavailable');
  chunks.splice(4, 0, roadVehicleRefresh);
  chunks.splice(10, 0, cockpitRefresh);
  chunks.splice(11, 0, fleetRefresh);
  chunks.splice(22, 0, playerRefresh);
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
