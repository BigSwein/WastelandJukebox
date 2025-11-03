import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const RadioContext = createContext();

export const RadioProvider = ({ children }) => {
  const [source, setSource] = useState("YOUTUBE");
  const [playlistURL, setPlaylistURL] = useState("");

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem("radioSource");
      if (saved) setSource(saved);
      const url = await AsyncStorage.getItem("playlistURL");
      if (url) setPlaylistURL(url);
    })();
  }, []);

  const changeSource = async (newSource) => {
    setSource(newSource);
    await AsyncStorage.setItem("radioSource", newSource);
  };

  const changePlaylist = async (url) => {
    setPlaylistURL(url);
    await AsyncStorage.setItem("playlistURL", url);
  };

  return (
    <RadioContext.Provider value={{ source, changeSource, playlistURL, changePlaylist }}>
      {children}
    </RadioContext.Provider>
  );
};

export const useRadio = () => useContext(RadioContext);