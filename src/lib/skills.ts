import type { Skill } from "./ipc";

/** Checked wins before a skill is trusted: one lucky run proves little. */
export const TRUST = 3;

/** All counted runs: checked wins, failures, and times the person stepped in. */
export const skillRuns = (skill: Skill) => skill.wins + skill.fails + skill.helped;

/** The last run failed after the last checked win. */
export const skillBroken = (skill: Skill) => !!skill.fail_note && skill.last_fail > skill.at;

/**
 * Trusted: 3 or more checked wins, at least 80% of counted runs, and the
 * last run did not fail. This is the one rule My Skills and Home show.
 */
export const skillTrusted = (skill: Skill) => {
  const runs = skillRuns(skill);
  return runs > 0 && skill.wins >= TRUST && skill.wins / runs >= 0.8 && !skillBroken(skill);
};

/** How many of the saved skills are trusted. */
export const trustedSkills = (skills: Skill[]) => skills.filter(skillTrusted).length;
