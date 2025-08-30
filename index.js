import { useAPI } from './hooks/api';
import useInstnt from './hooks/instnt';
import useTeams from './hooks/teams';
import usePicks from './hooks/picks';

// Export all hooks for easy importing
export {
  // API hooks
  useAPI,
  useInstnt,
  useTeams,
  usePicks
};

// You can also export default as an object with all hooks
export default {
  // PicksPro
  // PicksProvider,
  // usePicks,
  useAPI,
  useInstnt,
  useTeams,
  usePicks

};