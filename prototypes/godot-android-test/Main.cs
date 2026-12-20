using System.Diagnostics;
using System.Runtime.InteropServices;
using Augury.Sim;
using Godot;

/// <summary>
/// Android test scene: draws the hex board and the deterministic battle from <see cref="HexSim"/>, reacts to
/// touch, and reports the .NET runtime, the battle hash (to compare with desktop) and how long the AI-like
/// search takes on the device.
/// </summary>
public partial class Main : Node2D
{
    private const float HexR = 34f;
    private HexSim.Unit[] _units = HexSim.Lineup(0);
    private (int Q, int R)? _touched;
    private Label _info = null!;
    private string _report = "";

    public override void _Ready()
    {
        _info = new Label { Position = new Vector2(12, 8), Size = new Vector2(380, 380), AutowrapMode = TextServer.AutowrapMode.WordSmart };
        _info.AddThemeFontSizeOverride("font_size", 13);
        AddChild(_info);
        var run = new Button { Text = "Run AI search again", Position = new Vector2(12, 330), Size = new Vector2(200, 44) };
        run.Pressed += RunTests;
        AddChild(run);
        RunTests();
    }

    private void RunTests()
    {
        var end = HexSim.Battle(HexSim.Lineup(0));
        ulong battleHash = HexSim.Hash(end);
        var sw = Stopwatch.StartNew();
        var (battles, searchHash) = HexSim.Search(40);
        sw.Stop();
        _units = end;
        _report = $"Godot {Engine.GetVersionInfo()["string"]}\n{RuntimeInformation.FrameworkDescription}\n{OS.GetName()} {RuntimeInformation.ProcessArchitecture} · {OS.GetModelName()}\n\n" +
                  $"Battle hash: {battleHash:X16}\nSearch hash: {searchHash:X16}\nSearch: {battles} battles in {sw.ElapsedMilliseconds} ms" +
                  $" ({(battles * 1000.0 / Math.Max(1, sw.ElapsedMilliseconds)):F0}/s)\n\nTap a hex.";
        GD.Print($"AUGURY_TEST battle={battleHash:X16} search={searchHash:X16} battles={battles} ms={sw.ElapsedMilliseconds} runtime=\"{RuntimeInformation.FrameworkDescription}\" os={OS.GetName()} arch={RuntimeInformation.ProcessArchitecture}");
        UpdateInfo();
        QueueRedraw();
    }

    private void UpdateInfo() => _info.Text = _report + (_touched is { } t ? $" Touched: ({t.Q}, {t.R})" : "");

    private Vector2 Centre => new(GetViewportRect().Size.X * 0.68f, GetViewportRect().Size.Y * 0.5f);

    private Vector2 ToPixel(int q, int r) => Centre + new Vector2(HexR * Mathf.Sqrt(3) * (q + r / 2f), HexR * 1.5f * r);

    public override void _Input(InputEvent e)
    {
        Vector2? at = e switch
        {
            InputEventScreenTouch { Pressed: true } t => t.Position,
            _ => null,
        };
        if (at is not { } p) return;
        foreach (var h in HexSim.Hexes)
            if (ToPixel(h.Q, h.R).DistanceTo(p) < HexR * 0.9f) { _touched = h; UpdateInfo(); QueueRedraw(); return; }
    }

    public override void _Draw()
    {
        foreach (var h in HexSim.Hexes)
        {
            var c = ToPixel(h.Q, h.R);
            var pts = new Vector2[6];
            for (int k = 0; k < 6; k++) { float a = Mathf.DegToRad(60 * k - 30); pts[k] = c + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * (HexR - 2); }
            bool hit = _touched is { } t && t == h;
            DrawColoredPolygon(pts, hit ? new Color("f1c35a") : new Color("22324a"));
        }
        foreach (var u in _units)
        {
            if (u.Hp <= 0) continue;
            var col = u.Team == 0 ? new Color("4aa3ff") : new Color("ff6a4a");
            DrawCircle(ToPixel(u.Q, u.R), HexR * 0.55f, col);
            DrawString(ThemeDB.FallbackFont, ToPixel(u.Q, u.R) + new Vector2(-8, 5), u.Hp.ToString(), fontSize: 14);
        }
    }
}
