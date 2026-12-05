Option Explicit

' 縦書きの見え方テスト（3つの書き方をくらべる）
Sub 縦書きテスト()
    Const F As String = "UD デジタル 教科書体 N-R"
    Dim ws As Worksheet, t As String, i As Long, n As Long, ch As String
    Dim cols As Variant, k As Long, c As Range

    Application.ScreenUpdating = False
    Application.DisplayAlerts = False
    On Error Resume Next
    ActiveWorkbook.Worksheets("見え方テスト").Delete
    On Error GoTo 0
    Application.DisplayAlerts = True
    Set ws = ActiveWorkbook.Worksheets.Add
    ws.Name = "見え方テスト"
    ActiveWindow.DisplayGridlines = False

    t = "「がんばろう。」と、ノートにきゃっ（笑）～…"
    n = Len(t)
    cols = Array(2, 4, 6)            ' B列＝A、D列＝B、F列＝C

    For k = 0 To 2
        With ws.Cells(1, cols(k))
            .Value = Array("A", "B", "C")(k)
            .Font.Name = F: .Font.Size = 14: .Font.Bold = True
            .HorizontalAlignment = xlCenter
        End With
        ws.Columns(cols(k)).ColumnWidth = 5
        ws.Columns(cols(k) + 1).ColumnWidth = 2
    Next k
    ws.Rows(1).RowHeight = 24

    For i = 1 To n + 1
        If i <= n Then ch = Mid(t, i, 1) Else ch = "た。"   ' 最後は、行の最後のマスに句読点が入る形
        ws.Rows(i + 1).RowHeight = 26
        For k = 0 To 2
            Set c = ws.Cells(i + 1, cols(k))
            c.NumberFormat = "@"
            c.Value = ch
            c.Font.Size = 18
            c.HorizontalAlignment = xlCenter
            c.VerticalAlignment = xlCenter
            c.Borders.LineStyle = xlContinuous
            c.Borders.Color = RGB(200, 200, 200)
            Select Case k
                Case 0   ' A：ふつうの書体＋「縦書き」
                    c.Font.Name = F
                    c.Orientation = xlVertical
                Case 1   ' B：@のついた書体＋文字の向き-90度
                    c.Font.Name = "@" & F
                    c.Orientation = -90
                Case 2   ' C：字ごとに向きと位置を変える
                    c.Font.Name = F
                    If InStr("、。，．", Left(ch, 1)) > 0 Then
                        c.HorizontalAlignment = xlRight
                        c.VerticalAlignment = xlTop
                    ElseIf InStr("ー－―～〜…‥（）「」『』【】", ch) > 0 Then
                        c.Orientation = -90
                    ElseIf InStr("ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ", ch) > 0 Then
                        c.HorizontalAlignment = xlRight
                        c.VerticalAlignment = xlTop
                    ElseIf Len(ch) = 2 Then
                        c.Characters(2, 1).Font.Size = 12
                        c.HorizontalAlignment = xlLeft
                    End If
            End Select
        Next k
    Next i

    With ws.Cells(2, 8)
        .Value = "この画面の写真を送ってください。"
        .Font.Name = F: .Font.Size = 14
    End With
    ws.Cells(3, 8).Value = "（A・B・Cの3つの書き方をくらべます）"
    ws.Cells(3, 8).Font.Name = F
    ws.Range("A1").Select
    ActiveWindow.Zoom = 100
    Application.ScreenUpdating = True
End Sub
