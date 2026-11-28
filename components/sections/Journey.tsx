import { ScrollBuild } from "@/components/build/ScrollBuild";

/** Home — from vision to reality: one house built in five stages as the visitor scrolls. */
export function Journey() {
  return (
    <ScrollBuild
      id="journey"
      headingId="journey-title"
      title={
        <>
          From vision
          <br />
          to reality
        </>
      }
    />
  );
}
