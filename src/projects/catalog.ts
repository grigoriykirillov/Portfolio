import { GeoSearch } from "./examples/GeoSearch";
import { PixelHistory } from "./examples/PixelHistory";

export const projects = [
  {
    id: "valstore" as const,
    name: "ValStore",
    demo: GeoSearch,
    category: "database",
    language: "C++",
    stack: "C++23 · TCP · CMake · Google Test",
  },
  {
    id: "circular-buffer" as const,
    name: "CircularBuffer",
    demo: PixelHistory,
    category: "library",
    language: "C++",
    stack: "C++17 · STL · CMake · Google Test",
  },
];

export type Project = (typeof projects)[number];
export const projectIds: string[] = projects.map((project) => project.id);
