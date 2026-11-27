import React, { useCallback, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { DroneFlightExperience } from './components/DroneFlightExperience';
import { DealRoomMemorandum } from './components/DealRoomMemorandum';

export default function App() {
  // O site abre obrigatoriamente na experiência de Voo Panorâmico de Drone 100vw x 100vh
  const [viewMode, setViewMode] = useState<'drone' | 'dealroom'>('drone');
  const [droneSessionKey, setDroneSessionKey] = useState<number>(1);

  const handleEnterDealRoom = useCallback(() => {
    setViewMode('dealroom');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleReplayDroneFlight = useCallback(() => {
    setDroneSessionKey((k) => k + 1);
    setViewMode('drone');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <>
      {/* Memorando Executivo completo do Deal Room (revelado suavemente após pouso ou clique) */}
      {viewMode === 'dealroom' && (
        <DealRoomMemorandum onReplayDroneFlight={handleReplayDroneFlight} />
      )}

      {/* Abertura obrigatória em tela cheia 100vw x 100vh: Voo Panorâmico 3D até o Mercado Vila */}
      <AnimatePresence>
        {viewMode === 'drone' && (
          <DroneFlightExperience
            key={droneSessionKey}
            onEnterDealRoom={handleEnterDealRoom}
          />
        )}
      </AnimatePresence>
    </>
  );
}
