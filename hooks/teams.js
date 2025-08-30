import React from "react";
import { useAPI } from "./api";

const useTeams = (store) => {
  const [teams, setTeams] = React.useState([]);

  const api = useAPI(store);

  const list = async () => {
    try {
      const response = await api.getTeams();
      setTeams(response.teams || []);
    } catch (error) {
      console.error("Error fetching teams:", error);
    }
  };

  const get = async (id) => {
    let team = teams.find((t) => t.id === id);
    if (!team) {
      // console.warn('not found, fetching', id)
      const resp = await api.getTeam(id);
      // console.log('fetched team', resp);
      team = resp;
      setTeams((prevTeams) => [...prevTeams, team]);
    }
    return team;
  };

  return {
    get,
    list,
  };
};

export default useTeams;
