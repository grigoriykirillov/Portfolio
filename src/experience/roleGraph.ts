// Inclusive ISO dates. An ongoing role has no chronological successor yet.
type Period = { start: string; end?: string };

export function roleGraph<T extends Period>(roles: T[]) {
  const sorted = [...roles].sort((a, b) => a.start.localeCompare(b.start));
  function successors(end?: string) {
    const next: T[] = [];
    let earliestEnd: string | undefined;
    for (const role of sorted) {
      if (end && role.start <= end) continue;
      if (earliestEnd && role.start > earliestEnd) break;
      next.push(role);
      if (role.end && (!earliestEnd || role.end < earliestEnd))
        earliestEnd = role.end;
    }
    return next;
  }
  return {
    head: successors(),
    entries: sorted.map((role) => ({
      role,
      next: role.end ? successors(role.end) : [],
    })),
  };
}
