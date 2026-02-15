package com.collaborative_whiteboard.collaborative_whiteboard.Controllers;

import com.collaborative_whiteboard.collaborative_whiteboard.DrawEventModel;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
public class WhiteBoardController {
    @MessageMapping("/draw")
    @SendTo("/topic/canvas")
    public DrawEventModel draw(DrawEventModel coords) {
        return coords;
    }
}
