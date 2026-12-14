export function isTeamCompatibleWithCompetition(params: {
  competitionGender?: string | null;
  competitionBirthYear?: number | null;
  teamGender?: string | null;
  teamBirthYear?: number | null;
}): boolean {
  const {
    competitionGender,
    competitionBirthYear,
    teamGender,
    teamBirthYear,
  } = params;

  if (!competitionGender || !teamGender) {
    return false;
  }

  if (competitionGender === "Юноши") {
    if (teamGender !== "Юноши") {
      return false;
    }
    if (competitionBirthYear != null) {
      return teamBirthYear != null && teamBirthYear >= competitionBirthYear;
    }
    return true;
  }

  if (competitionGender === "Мужчины") {
    return teamGender === "Мужчины" || teamGender === "Юноши";
  }

  if (competitionGender === "Девушки") {
    if (teamGender !== "Девушки") {
      return false;
    }
    if (competitionBirthYear != null) {
      return teamBirthYear != null && teamBirthYear >= competitionBirthYear;
    }
    return true;
  }

  if (competitionGender === "Женщины") {
    return teamGender === "Женщины" || teamGender === "Девушки";
  }

  return competitionGender === teamGender;
}
