Add-Type -AssemblyName System.Drawing

$assets = Split-Path -Parent $MyInvocation.MyCommand.Path

function New-RoundedRectanglePath {
    param(
        [System.Drawing.RectangleF]$Rectangle,
        [float]$Radius
    )

    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $diameter = $Radius * 2
    $arc = [System.Drawing.RectangleF]::new($Rectangle.X, $Rectangle.Y, $diameter, $diameter)

    $path.AddArc($arc, 180, 90)
    $arc.X = $Rectangle.Right - $diameter
    $path.AddArc($arc, 270, 90)
    $arc.Y = $Rectangle.Bottom - $diameter
    $path.AddArc($arc, 0, 90)
    $arc.X = $Rectangle.Left
    $path.AddArc($arc, 90, 90)
    $path.CloseFigure()
    return $path
}

function New-LogoPathA {
    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $path.StartFigure()
    $path.AddLine(300, 750, 300, 330)
    $path.AddLine(300, 330, 540, 540)
    $path.AddLine(540, 540, 780, 330)
    $path.AddLine(780, 330, 780, 750)
    return $path
}

function New-LogoPathB {
    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $path.StartFigure()
    $path.AddLine(300, 330, 540, 540)
    $path.AddLine(540, 540, 780, 750)
    return $path
}

function Draw-Logo {
    param(
        [System.Drawing.Graphics]$Graphics,
        [bool]$DarkBackground
    )

    $graphics = $Graphics
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    if ($DarkBackground) {
        $backgroundPath = New-RoundedRectanglePath ([System.Drawing.RectangleF]::new(0, 0, 1080, 1080)) 240
        $backgroundBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
            [System.Drawing.PointF]::new(1080, 0),
            [System.Drawing.PointF]::new(0, 1080),
            [System.Drawing.Color]::FromArgb(255, 20, 25, 48),
            [System.Drawing.Color]::FromArgb(255, 7, 8, 13)
        )
        $graphics.FillPath($backgroundBrush, $backgroundPath)

        $orbitPenA = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(15, 255, 255, 255), 2)
        $orbitPenB = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(19, 105, 169, 255), 2)
        $graphics.DrawEllipse($orbitPenA, 185, 185, 710, 710)
        $graphics.DrawEllipse($orbitPenB, 250, 250, 580, 580)
        $orbitPenA.Dispose()
        $orbitPenB.Dispose()
        $backgroundBrush.Dispose()
        $backgroundPath.Dispose()
    }

    $pathA = New-LogoPathA
    $pathB = New-LogoPathB

    $penA = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(255, 242, 240, 234), 34)
    $penA.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $penA.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $penA.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

    $gradientBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
        [System.Drawing.PointF]::new(300, 330),
        [System.Drawing.PointF]::new(780, 750),
        [System.Drawing.Color]::FromArgb(255, 163, 135, 255),
        [System.Drawing.Color]::FromArgb(255, 87, 212, 255)
    )
    $penB = [System.Drawing.Pen]::new($gradientBrush, 34)
    $penB.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $penB.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $penB.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

    $graphics.DrawPath($penA, $pathA)
    $graphics.DrawPath($penB, $pathB)

    $coreBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 242, 240, 234))
    $graphics.FillEllipse($coreBrush, 510, 510, 60, 60)

    $coreBrush.Dispose()
    $penB.Dispose()
    $gradientBrush.Dispose()
    $penA.Dispose()
    $pathB.Dispose()
    $pathA.Dispose()
}

function Save-Logo {
    param(
        [string]$Name,
        [bool]$DarkBackground
    )

    $bitmap = [System.Drawing.Bitmap]::new(1080, 1080, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.Clear([System.Drawing.Color]::Transparent)
    Draw-Logo -Graphics $graphics -DarkBackground $DarkBackground
    $bitmap.Save((Join-Path $assets $Name), [System.Drawing.Imaging.ImageFormat]::Png)
    $graphics.Dispose()
    $bitmap.Dispose()
}

Save-Logo -Name "nxuslab-logo-instagram.png" -DarkBackground $true
Save-Logo -Name "nxuslab-logo-transparent.png" -DarkBackground $false
