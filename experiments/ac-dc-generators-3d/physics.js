// Ideal rotating coil with a resistive load.
window.GeneratorPhysics = {
  sample(angle, parameters) {
    const { magneticField, turns, angularSpeed, loadResistance, internalResistance, mode } = parameters;
    const area = 1; // square metres per turn
    const flux = magneticField * area * Math.cos(angle);
    const peakEmf = turns * magneticField * area * angularSpeed;
    const inducedEmf = peakEmf * Math.sin(angle);
    const terminalEmf = mode === 'dc' ? Math.abs(inducedEmf) : inducedEmf;
    const current = terminalEmf / (loadResistance + internalResistance);
    return { flux, peakEmf, inducedEmf, terminalEmf, current, voltage: current * loadResistance };
  }
};
