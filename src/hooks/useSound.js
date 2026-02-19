import { useRef, useCallback } from "react";
import {
  createAudioContext,
  playClick as _playClick,
  playComplete as _playComplete,
  playStart as _playStart,
  playDelete as _playDelete,
  playCelebration as _playCelebration,
} from "../utils/sounds.js";

export function useSound() {
  const audioCtxRef = useRef(null);

  const ensureAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = createAudioContext();
    }
  }, []);

  const playClick = useCallback(() => {
    ensureAudio();
    _playClick(audioCtxRef.current);
  }, [ensureAudio]);

  const playComplete = useCallback(() => {
    ensureAudio();
    _playComplete(audioCtxRef.current);
  }, [ensureAudio]);

  const playStart = useCallback(() => {
    ensureAudio();
    _playStart(audioCtxRef.current);
  }, [ensureAudio]);

  const playDelete = useCallback(() => {
    ensureAudio();
    _playDelete(audioCtxRef.current);
  }, [ensureAudio]);

  const playCelebration = useCallback(() => {
    ensureAudio();
    _playCelebration(audioCtxRef.current);
  }, [ensureAudio]);

  return { ensureAudio, playClick, playComplete, playStart, playDelete, playCelebration };
}
