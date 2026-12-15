// Synthetic native Windows fixture for the recorder QA lab.
// Three tiny WinForms apps, compiled to qacalc.exe, qanotes.exe and
// qaoverlay.exe. They show only synthetic text and sit offscreen; the lab
// drives them with UI Automation (no mouse or keyboard input).
using System;
using System.Drawing;
using System.Windows.Forms;

static class Program
{
    [STAThread]
    static void Main(string[] args)
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        string role = "calc";
        for (int i = 0; i < args.Length - 1; i++)
        {
            if (args[i] == "--role") role = args[i + 1];
        }
        Form form;
        if (role == "notes") form = new NotesForm();
        else if (role == "overlay") form = new OverlayForm();
        else form = new CalcForm();
        Application.Run(form);
    }
}

static class Ui
{
    public static void Setup(Form form, string title, int width, int height)
    {
        form.Text = title;
        form.FormBorderStyle = FormBorderStyle.FixedToolWindow;
        form.StartPosition = FormStartPosition.Manual;
        // Offscreen on every common monitor layout: native window, never shown.
        form.Location = new Point(-3200, -2600);
        form.Size = new Size(width, height);
        form.ShowInTaskbar = false;
        form.TopMost = false;
    }
}

class CalcForm : Form
{
    public const string BaseTitle = "QA Calculator (synthetic)";
    Label display;
    string expression = "";

    public CalcForm()
    {
        Ui.Setup(this, BaseTitle, 280, 230);
        display = new Label();
        display.Name = "resultValue";
        display.AutoSize = false;
        display.Location = new Point(14, 10);
        display.Size = new Size(240, 28);
        display.Font = new Font(FontFamily.GenericSansSerif, 12f, FontStyle.Bold);
        display.Text = "0";
        display.TextAlign = ContentAlignment.MiddleRight;
        display.BorderStyle = BorderStyle.FixedSingle;
        Controls.Add(display);

        MakeButton("4", 14, 48);
        MakeButton("+", 70, 48);
        MakeButton("2", 126, 48);
        MakeButton("=", 182, 48);
        MakeButton("3", 70, 92);
        MakeButton("Clear", 126, 92);
    }

    void MakeButton(string text, int x, int y)
    {
        Button b = new Button();
        b.Text = text;
        b.Name = text == "Clear" ? "clearButton" : "btn" + (text == "+" ? "Plus" : text == "=" ? "Equals" : text);
        b.AccessibleName = text;
        b.Location = new Point(x, y);
        b.Size = new Size(50, 34);
        b.Click += delegate { Press(text); };
        Controls.Add(b);
    }

    void Press(string text)
    {
        if (text == "Clear")
        {
            expression = "";
            Text = BaseTitle;
            UpdateDisplay();
            return;
        }
        if (text == "=")
        {
            int sum = 0;
            bool ok = false;
            string[] parts = expression.Split('+');
            if (parts.Length == 2)
            {
                int a, b;
                if (int.TryParse(parts[0].Trim(), out a) && int.TryParse(parts[1].Trim(), out b))
                {
                    sum = a + b;
                    ok = true;
                }
            }
            if (ok)
            {
                display.Text = sum.ToString();
                Text = "QA Calc result " + sum + " (synthetic)";
            }
            else
            {
                display.Text = "error";
                Text = "QA Calculator error (synthetic)";
            }
            return;
        }
        if (text == "+")
        {
            if (expression.Length > 0 && !expression.EndsWith(" ")) expression += " + ";
        }
        else
        {
            expression += text;
        }
        UpdateDisplay();
    }

    void UpdateDisplay()
    {
        display.Text = expression.Length == 0 ? "0" : expression.TrimEnd();
    }
}

class NotesForm : Form
{
    public const string BaseTitle = "QA Notes (synthetic)";
    public const string AppendLine = "[SYNTHETIC QA LINE]\r\n";
    TextBox note;

    public NotesForm()
    {
        Ui.Setup(this, BaseTitle, 380, 240);
        note = new TextBox();
        note.Name = "noteBox";
        note.AccessibleName = "Synthetic note";
        note.Multiline = true;
        note.ScrollBars = ScrollBars.Vertical;
        note.Location = new Point(12, 12);
        note.Size = new Size(336, 130);
        note.Text = "";
        Controls.Add(note);

        Button append = new Button();
        append.Text = "Append synthetic line";
        append.Name = "appendSynthetic";
        append.AccessibleName = "Append synthetic line";
        append.Location = new Point(12, 152);
        append.Size = new Size(180, 34);
        append.Click += delegate { note.Text = note.Text + AppendLine; };
        Controls.Add(append);
    }
}

class OverlayForm : Form
{
    public const string BaseTitle = "QA Overlay (synthetic)";
    Label state;

    public OverlayForm()
    {
        Ui.Setup(this, BaseTitle, 240, 130);
        state = new Label();
        state.Name = "overlayState";
        state.Location = new Point(12, 10);
        state.Size = new Size(210, 22);
        state.Text = "Synthetic recorder panel (stand-in)";
        Controls.Add(state);

        Button done = new Button();
        done.Text = "Done";
        done.Name = "doneButton";
        done.AccessibleName = "Done";
        done.Location = new Point(12, 42);
        done.Size = new Size(110, 34);
        done.Click += delegate { state.Text = "Done clicked (synthetic)"; };
        Controls.Add(done);
    }
}
