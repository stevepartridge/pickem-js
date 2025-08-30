import React from "react";
import { useAPI } from "./api";

const usePicks = (store) => {

  const api = useAPI(store);

  // const {
  //   api,
  //   player,
  //   group,
  //   season
  // } = props;

  const [picks, setPicks] = React.useState({});
  const [loading, setLoading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState(null);

  const makePick = async (playerId, groupId, eventId, pick, score) => {
    console.log("Making pick:", playerId, groupId, eventId, pick, score);
    if (!playerId || !groupId) {
      console.error("Missing player or group ID");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const resp = await api.makePick(groupId, playerId, eventId, pick, score);

      if (resp?.error) {
        setError(resp);
        return;
      }

      if (resp?.pick?.id) {
        // No 'await' needed as updatePicks is synchronous
        updatePicks([resp.pick]);
      }
    } catch (e) {
      setError({ error: e.message || 'An unexpected error occurred' });
    } finally {
      // This now runs on success, API error, or unexpected error
      setSaving(false);
    }
  };

  const hasPick = (eventId, groupId) => {
    const effectiveGroupId = groupId || group?.id;
    if (!effectiveGroupId) return false;

    // Use optional chaining and check for non-empty string
    return !!picks?.[effectiveGroupId]?.[eventId]?.predicted_winner;
  };

  const isPicked = (eventId, predicted, groupId) => {
    const effectiveGroupId = groupId || group?.id;
    if (!effectiveGroupId) return false;

    const evt = picks?.[effectiveGroupId]?.[eventId];
    return evt?.predicted_winner === predicted;
  };

  const pickLeads = (game, predicted, groupId) => {
    const effectiveGroupId = groupId || group?.id;
    if (!isPicked(game?.id, predicted, effectiveGroupId)) {
      return false;
    }

    if (game?.home_id === predicted) {
      return game?.home_score > game?.away_score;
    }
    if (game?.away_id === predicted) {
      return game?.away_score > game?.home_score;
    }
    return false;
  };

  const isCorrect = (eventId, groupId) => {
    const effectiveGroupId = groupId || group?.id;
    if (!effectiveGroupId) return false;

    const evt = picks?.[effectiveGroupId]?.[eventId];
    if (!evt?.predicted_winner) return false;

    return evt.correct || evt.predicted_winner === evt.outcome;
  };

  const updatePicks = async (list) => {
    if (!list || !list?.length) {
      return;
    }

    // Create a new object from the existing state to avoid mutation
    const newPicks = { ...picks };

    list.forEach(item => {
      // Ensure the nested group object exists, creating a new one if needed
      if (!newPicks[item.group_id]) {
        newPicks[item.group_id] = {};
      }
      // Assign the pick to the new structure
      newPicks[item.group_id][item.competition_id] = item;
    });

    setPicks(newPicks);
  };

  const loadPicks = async (start_at, end_at) => {
    if (!start_at || !end_at) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await api.getPicks({
        "range.from": start_at,
        "range.to": end_at
      });

      if (resp?.error) {
        setError(resp);
        return;
      }

      if (resp?.picks) {
        updatePicks(resp.picks);
      }
    } catch (e) {
      setError({ error: e.message || 'Failed to load picks' });
    } finally {
      setLoading(false);
    }
  }


  // const checkIn = React.useCallback(() => {
  //   if (player?.id) {
  //     console.log('check in', player.id);
  //     // socket.send("player", player);
  //   }
  // }, [player?.id]);

  // React.useEffect(() => {
  //   // Guard against running without essential props
  //   if (!player?.id || !season?.id) {
  //     return;
  //   }

  //   loadPicks();
  //   checkIn();

  // }, [player?.id, season?.id, loadPicks, checkIn]); // Complete dependency array

  return {
    picks,
    loading,
    error,
    load: loadPicks,
    makePick,
    hasPick,
    isPicked,
    pickLeads,
    isCorrect
  }
};

export default usePicks;
