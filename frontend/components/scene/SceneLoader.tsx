"use client";

import dynamic from "next/dynamic";

// Three.js needs the browser, so the scene is never rendered on the server
const SceneLoader = dynamic(() => import("./Scene"), { ssr: false });

export default SceneLoader;
