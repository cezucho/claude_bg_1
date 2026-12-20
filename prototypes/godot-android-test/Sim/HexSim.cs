namespace Augury.Sim;

/// <summary>
/// A tiny deterministic hex battle with no engine dependency and no floating point: ten units on a radius-2
/// board act in initiative order, hit the nearest enemy and step toward it. It stands in for the real
/// simulation to check that pure C# logic runs, and gives identical results, on desktop and on Android.
/// </summary>
public static class HexSim
{
    /// <summary>One champion: axial position, team, HP, damage and initiative.</summary>
    public sealed record Unit(int Id, int Team, int Q, int R, int Hp, int Dmg, int Init);

    /// <summary>All 19 hexes of a radius-2 board in axial coordinates.</summary>
    public static readonly (int Q, int R)[] Hexes = BuildHexes();

    static (int, int)[] BuildHexes()
    {
        var list = new List<(int, int)>();
        for (int q = -2; q <= 2; q++)
            for (int r = Math.Max(-2, -q - 2); r <= Math.Min(2, -q + 2); r++) list.Add((q, r));
        return list.ToArray();
    }

    /// <summary>Hex distance in axial coordinates.</summary>
    public static int Dist(int q1, int r1, int q2, int r2) => (Math.Abs(q1 - q2) + Math.Abs(r1 - r2) + Math.Abs(q1 + r1 - q2 - r2)) / 2;

    /// <summary>A fixed starting line-up: Blue on the bottom rows, Red mirrored on top.</summary>
    public static Unit[] Lineup(int variant)
    {
        var u = new List<Unit>();
        (int, int)[] blue = { (-2, 2), (-1, 2), (0, 2), (0, 1), (1, 1) };
        for (int i = 0; i < 5; i++)
        {
            var (q, r) = blue[(i + variant) % 5];
            u.Add(new Unit(i, 0, q, r, 12 + (i * 7 + variant) % 9, 2 + (i + variant) % 4, 1 + (i * 3 + variant) % 6));
            u.Add(new Unit(i + 5, 1, -q, -r, 12 + (i * 5 + variant) % 9, 2 + (i * 2 + variant) % 4, 1 + (i * 5 + variant) % 6));
        }
        return u.ToArray();
    }

    /// <summary>Runs up to <paramref name="rounds"/> rounds and returns the final units.</summary>
    public static Unit[] Battle(Unit[] start, int rounds = 6)
    {
        var u = start.ToArray();
        for (int round = 0; round < rounds; round++)
        {
            var order = Enumerable.Range(0, u.Length).Where(i => u[i].Hp > 0).OrderByDescending(i => u[i].Init).ThenBy(i => u[i].Id).ToArray();
            foreach (int i in order)
            {
                if (u[i].Hp <= 0) continue;
                var me = u[i];
                int best = -1, bd = int.MaxValue;
                for (int j = 0; j < u.Length; j++)
                {
                    if (u[j].Hp <= 0 || u[j].Team == me.Team) continue;
                    int d = Dist(me.Q, me.R, u[j].Q, u[j].R);
                    if (d < bd || (d == bd && u[j].Id < u[best].Id)) { bd = d; best = j; }
                }
                if (best < 0) return u;
                if (bd <= 1) { u[best] = u[best] with { Hp = u[best].Hp - me.Dmg }; continue; }
                (int Q, int R) step = (me.Q, me.R);
                int sd = bd;
                foreach (var h in Hexes)
                {
                    if (Dist(h.Q, h.R, me.Q, me.R) != 1 || u.Any(x => x.Hp > 0 && x.Q == h.Q && x.R == h.R)) continue;
                    int d = Dist(h.Q, h.R, u[best].Q, u[best].R);
                    if (d < sd) { sd = d; step = h; }
                }
                u[i] = me with { Q = step.Q, R = step.R };
            }
        }
        return u;
    }

    /// <summary>FNV-1a hash of the final state: equal hashes on two machines mean bit-identical results.</summary>
    public static ulong Hash(IEnumerable<Unit> units)
    {
        ulong h = 14695981039346656037UL;
        foreach (var x in units)
            foreach (int v in new[] { x.Id, x.Team, x.Q, x.R, x.Hp })
            {
                h ^= (uint)v; h *= 1099511628211UL;
            }
        return h;
    }

    /// <summary>
    /// A stand-in for the AI's search: for every Blue unit and every free hex, play the battle out and keep the
    /// best placement, repeated <paramref name="passes"/> times. Returns how many battles it ran and a hash of the choices.
    /// </summary>
    public static (int Battles, ulong Hash) Search(int passes)
    {
        int battles = 0; ulong h = 14695981039346656037UL;
        for (int p = 0; p < passes; p++)
        {
            var start = Lineup(p % 5);
            int bestScore = int.MinValue, bu = -1, bq = 0, br = 0;
            for (int i = 0; i < 5; i++)
                foreach (var hx in Hexes)
                {
                    if (start.Any(x => x.Q == hx.Q && x.R == hx.R)) continue;
                    var trial = start.ToArray();
                    trial[i * 2] = trial[i * 2] with { Q = hx.Q, R = hx.R };
                    var end = Battle(trial); battles++;
                    int score = end.Where(x => x.Team == 0).Sum(x => Math.Max(0, x.Hp)) - end.Where(x => x.Team == 1).Sum(x => Math.Max(0, x.Hp));
                    if (score > bestScore) { bestScore = score; bu = i; bq = hx.Q; br = hx.R; }
                }
            foreach (int v in new[] { bestScore, bu, bq, br }) { h ^= (uint)v; h *= 1099511628211UL; }
        }
        return (battles, h);
    }
}
