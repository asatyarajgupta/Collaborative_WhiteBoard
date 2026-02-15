package com.collaborative_whiteboard.collaborative_whiteboard;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class DrawEventModel {
    private int startX;
    private int startY;
    private int endX;
    private int endY;
    private String color;
    private String userId;

}
