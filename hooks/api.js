import React from 'react';

export const useAPI = (store) => {

  const [settings, setSettings] = React.useState({});
  const [session, setSession] = React.useState({});
  const [requestID, setRequestID] = React.useState();

  const deviceMetadata = () => {
    return {}
  }

  const applyConfig = async (data) => {
    console.log("apply config", data)
    setSettings(data);
    await store.set("config", data);
  }

  const requestCode = async (destination, extra) => {
    let u = "/v1/auth";
    console.log('requestCode', destination)
    try {
      let payload = {
        ...deviceMetadata(),
        "destination": destination
      }
      const joinGroupID = await store.get("invite.to_group_id");
      const joinGroupCode = await store.get("invite.to_group_code");
      console.log('joinGroupID', joinGroupID)
      if (joinGroupID) {
        payload.join_group_id = joinGroupID;
        payload.join_group_code = joinGroupCode;
      }
      const resp = await request("POST", u, payload);
      const data = await response(resp);
      if (data?.request_id) {
        setRequestID(data.request_id);
      }
      return data;
    } catch (e) {
      console.log('error', e)
      return { error: e }
    }
  }

  const validateCode = async (code, extra) => {
    let u = "/v1/auth";
    try {
      const resp = await request("POST", u, {
        // ...deviceMetadata(),
        request_id: requestID,
        code: code,
      });

      const data = await response(resp);
      if (data?.session) {
        setSession(data.session);
        setRequestID(false);
        await store.set("session", data.session);
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const logout = async () => {
    let u = `/v1/auth`;
    try {
      const data = await response(
        await request("DELETE", u)
      );
      // check for session, set, and clear request id
      if (data?.session) {
        setSession(data.session);
        setRequestID(false);
        await store.set("session", data.session);
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getSession = async () => {
    let u = `/v1/session`;
    let extra = deviceMetadata() || {};
    try {

      const data = await response(
        await request("GET", u, extra)
      );

      if (data?.error && data.error === "Invalid response") {
        return data;
      }

      console.log('api: get session', data)
      // check for session, set, and clear request id
      if (data?.session) {
        setSession(data.session);
        setRequestID(false);
        await store.set("session", data.session);
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getPlayer = async (token) => {
    let u = `/v1/player`;
    try {
      const data = await response(
        await request("GET", u)
      );
      // check for session, set, and clear request id
      if (data?.player) {
        // setPlayer(data.player);
        // setRequestID(false);
        await store.set("player", data.player);
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const updatePlayer = async (player) => {
    let u = `/v1/players/${player?.id}`;
    try {
      const data = await response(
        await request("PUT", u, player)
      );
      // check for session, set, and clear request id
      if (data?.player) {
        await store.set("player", data.player);
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const createPlayer = async (player) => {
    let u = `/v1/players`;
    try {
      const data = await response(
        await request("POST", u, player)
      );
      // check for session, set, and clear request id
      if (data?.player) {
        await store.set("player", data.player);
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getGroup = async (id, code) => {
    let u = `/v1/groups/${id}`;
    if (code) {
      u = u + `?invite.code=${code}`
    }

    console.log("get group", u)

    try {
      const data = await response(
        await request("GET", u)
      );
      // check for session, set, and clear request id
      if (data?.group) {
        // setGroup(data.group);
        // setRequestID(false);
        // await store.set("group", data.group);
        return data.group;
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getGroups = async () => {
    let u = `/v1/groups`;
    try {
      const data = await response(
        await request("GET", u)
      );
      // check for session, set, and clear request id
      if (data?.group) {
        // setGroup(data.group);
        // setRequestID(false);
        await store.set("groups", data.group);
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const updateGroup = async (group) => {
    let u = `/v1/groups/${group?.id}`;
    try {
      const data = await response(
        await request("PUT", u, group)
      );
      // check for session, set, and clear request id
      if (data?.group) {
        await store.set("group", data.group);
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const createGroup = async (group) => {
    let u = `/v1/groups`;
    try {
      const data = await response(
        await request("POST", u, group)
      );
      // check for session, set, and clear request id
      if (data?.group) {
        await store.set("group", data.group);
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const createGroupInvite = async (id) => {
    let u = `/v1/groups/${id}/invites`;
    console.log("invite to group", u)
    try {
      const data = await response(
        await request("POST", u)
      );
      // check for session, set, and clear request id
      if (data?.invite) {
        // setGroup(data.group);
        // setRequestID(false);
        // await store.set("group", data.group);
        return data.invite;
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const checkGroupExternalLink = async (provider) => {
    let u = `/v1/groups/${provider?.group_id}/external/check`;
    console.log("group external check", provider)
    try {
      const data = await response(
        await request("POST", u, {
          external: provider
        })
      );
      // check for session, set, and clear request id
      if (data?.external) {
        return data.external;
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const addGroupExternalLink = async (provider) => {
    let u = `/v1/groups/${provider?.group_id}/external`;
    console.log("group external link", provider)
    try {
      const data = await response(
        await request("POST", u, {
          external: provider
        })
      );
      // check for session, set, and clear request id
      if (data?.external) {
        return data.external;
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getGroupInvites = async (id) => {
    let u = `/v1/groups/${id}/invites`;
    console.log("get group invites", u)
    try {
      const data = await response(
        await request("GET", u)
      );
      // check for session, set, and clear request id
      if (data) {
        // setGroup(data.group);
        // setRequestID(false);
        // await store.set("group", data.group);
        return data;
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getGroupInvite = async (groupId, id) => {
    let u = `/v1/groups/${groupId}/invites/${id}`;
    console.log("get group invite", u)
    try {
      const data = await response(
        await request("GET", u)
      );
      // check for session, set, and clear request id
      if (data) {
        // setGroup(data.group);
        // setRequestID(false);
        // await store.set("group", data.group);
        return data;
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const revokeGroupInvite = async (groupId, id) => {
    let u = `/v1/groups/${groupId}/invites/${id}`;
    console.log("revoke group invite", u)
    try {
      const data = await response(
        await request("DELETE", u)
      );
      // check for session, set, and clear request id
      if (data) {
        // setGroup(data.group);
        // setRequestID(false);
        // await store.set("group", data.group);
        return data;
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const joinGroup = async (groupId, code) => {
    let u = `/v1/groups/${groupId}/join?invite.code=${code}`;
    console.log("join group", u)
    try {
      const data = await response(
        await request("GET", u)
      );
      // check for session, set, and clear request id
      if (data?.group) {
        // setGroup(data.group);
        // setRequestID(false);
        // await store.set("group", data.group);
        return data.group;
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getGroupPlayers = async (id) => {
    let u = `/v1/groups/${id}/players`;
    console.log("get group players", u)
    try {
      const data = await response(
        await request("GET", u)
      );

      if (data) {
        return data;
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getGroupPicks = async (id, filter) => {
    let u = `/v1/groups/${id}/picks`;
    console.log("get group players", u)
    try {
      const data = await response(
        await request("GET", u, filter)
      );

      if (data) {
        return data;
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const linkExternalPlayer = async (player) => {
    let u = `/v1/groups/${player?.group_id}/players/link`;
    console.log("link external player", u, player)
    try {
      const data = await response(
        await request("POST", u, {
          player: {
            id: player?.id,
            external_id: player?.external_id,
            external_type: player?.external_type,
            player_id: player?.player_id,
          }
        })
      );

      if (data) {
        return data;
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const makePick = async (groupId, playerId, eventId, pick, score) => {
    let u = `/v1/groups/${groupId}/pick`;
    console.log("make group pick")
    console.log("  group  :", groupId)
    console.log("  player :", playerId)
    console.log("  event  :", eventId)
    console.log("  pick   :", pick)
    console.log("  score  :", score)

    let payload = {
      player_id: playerId,
      competition_id: eventId,
      predicted_winner: pick,
    }

    if (score?.home && score?.away) {
      payload.predicted_home_score = score?.home;
      payload.predicted_away_score = score?.away;
    }

    console.log("pick payload", payload)
    try {
      const data = await response(
        await request("POST", u, payload)
      );
      // check for session, set, and clear request id
      if (data) {
        // setGroup(data.group);
        // setRequestID(false);
        // await store.set("group", data.group);
        return data;
      }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getPicks = async (payload) => {
    let u = `/v1/picks`;
    try {
      const data = await response(
        await request("GET", u, payload)
      );

      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getSeason = async () => {
    let u = `/v1/season`;
    try {
      const data = await response(
        await request("GET", u)
      );

      // if (data) {
      //   await store.set("groups", data.group);
      // }
      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getCompetitions = async (filter) => {
    let u = `/v1/competitions`;

    try {
      const data = await response(
        await request("GET", u, filter)
      );

      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getTeam = async (id) => {
    // console.log('get team', id)
    // await store.remove("teams");


    let list = await store.get("teams");
    if (!list) {
      const teams = await getTeams();
      list = teams.teams;
    }

    if (list?.length > 0) {
      const team = list.find((t) => t.id === id);
      if (team?.id) {
        // console.log("  found team", team.id)
        return team;
      }
    }

    return {
      error: true,
      message: `team ${id} not found`,
    }

  }

  const getTeams = async () => {
    let u = `/v1/teams`;
    try {
      const data = await response(
        await request("GET", u)
      );
      if (data?.teams?.length > 0) {
        await store.set("teams", data.teams);
      }

      return data;

    } catch (e) {
      return {
        error: e
      }
    }
  }


  const getTeamSchedule = async (id, query) => {

    let u = `/v1/teams/${id}/schedule`;
    try {
      const data = await response(
        await request("GET", u, query)
      );


      return data;

    } catch (e) {
      return {
        error: e
      }
    }

  }

  const getStandings = async (groupId, filter) => {
    let u = `/v1/groups/${groupId}/standings`;

    try {
      const data = await response(
        await request("GET", u, filter)
      );

      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const saveNotificationToken = async (token) => {
    let u = `/v1/device`;
    try {
      const data = await response(
        await request("PUT", u, {
          notification_token: token
        })
      );

      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const generateName = async () => {
    let u = `/v1/generate/name`;
    try {
      const data = await response(
        await request("GET", u)
      );

      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const getInfo = async () => {
    let u = `/info`;

    try {
      const data = await response(
        await request("GET", u)
      );

      return data;
    } catch (e) {
      return { error: e }
    }
  }

  const request = async (method, url, query, payload) => {

    const cfg = await store.get("config");
    console.log("request, config", cfg)
    if (!cfg.api) {
      console.warn("API is not configured");
      return
    }

    const options = {
      method: 'GET',
      headers: {},
    };

    method = method.toUpperCase();

    switch (method) {
      case "GET":
      case "DELETE":
        options.method = method
        break;
      case "POST":
      case "PUT":
        options.method = method;
        if (query && !payload) {
          payload = query;
          query = null;
        }
        options.body = JSON.stringify(payload);
        break;
      default:
        console.log('meh method', method)
        break;
    }
    console.log("cfg", cfg)
    // const settings = await store.get("settings");
    url = cfg.api + url
    // url = config.base_uri + url
    if (query) {
      let added;
      if (url.indexOf("?") < 0) {
        url = url + "?"
        added = true;
      }

      let first = true;
      for (const key in query) {
        if (first) {
          first = false;
          url = url + key + "=" + query[key]
          continue
        }
        url = url + "&" + key + "=" + query[key]
      }
    }

    options.headers = new window.Headers();
    options.headers.append("Accept", "application/json");
    options.headers.append("Content-Type", "application/json; charset=utf-8");
    options.headers.append("Access-Control-Allow-Origin", window.location.origin);

    const s = await store.get("session");
    // console.log("SESSION", s)
    if (s && s.token !== "") {
      // console.log("   header:", "Authorization", "Bearer: " + s.token)
      options.headers.append("Authorization", "Bearer: " + s.token);
    }

    console.log('API Request')
    console.log('  method: ', method);
    console.log('     url: ', url);
    console.log('   query: ', query);
    console.log(' payload: ', payload);
    console.log(' headers:')

    for (var pair of options.headers.entries()) {
      console.log('   ', pair[0] + ': ' + pair[1]);
    }

    // console.log(' options:', options)

    return fetch(`${url}`, options);
  }

  const response = (resp) => {
    if (!resp || !resp?.json) {
      return { error: "Invalid response" };
    }

    // switch (response.status) {
    //   case 403:
    //     // permissionDenied();
    //     break;
    //   case 401:
    //     // unauthorized();
    //     break;
    //   default:
    //     // success();
    //     break;
    // }
    return resp.json().then((data) => {
      // console.log("response data:", data);
      return data;
    });
  };

  return {
    applyConfig,
    requestCode,
    validateCode,
    logout,
    getSession,
    getPlayer,
    createPlayer,
    updatePlayer,
    getGroup,
    getGroups,
    createGroup,
    updateGroup,
    createGroupInvite,
    getGroupInvites,
    getGroupInvite,
    revokeGroupInvite,
    getGroupPlayers,
    getGroupPicks,
    joinGroup,
    checkGroupExternalLink,
    addGroupExternalLink,
    linkExternalPlayer,
    getSeason,
    makePick,
    getPicks,
    getCompetitions,
    getTeam,
    getTeams,
    getStandings,
    getTeamSchedule,
    saveNotificationToken,
    generateName,
    session,
    requestID,
    getInfo,
  }
}