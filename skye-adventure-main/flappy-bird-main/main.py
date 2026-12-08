import pygame

import assets
import configs
from objects.background import Background
from objects.bird import Bird
from objects.coin import Coin
from objects.coin_counter import CoinCounter
from objects.column import Column
from objects.floor import Floor
from objects.gameover_message import GameOverMessage
from objects.gamestart_message import GameStartMessage
from objects.score import Score

pygame.init()

screen = pygame.display.set_mode((configs.SCREEN_WIDTH, configs.SCREEN_HEIGHT))

pygame.display.set_caption("Skye Adventure")

img = pygame.image.load('assets/icons/red_bird.png')
pygame.display.set_icon(img)


clock = pygame.time.Clock()
column_create_event = pygame.USEREVENT
running = True
gameover = False
gamestarted = False

assets.load_sprites()
assets.load_audios()

sprites = pygame.sprite.LayeredUpdates()


def get_bg_name(value):
    if value >= 31:
        return "galaxy_background"
    if value >= 21:
        return "night_background"
    if value >= 11:
        return "sunset_background"
    return "day_background"


current_bg = "day_background"


def create_sprites():
    Background(0, sprites)
    Background(1, sprites)
    Floor(0, sprites)
    Floor(1, sprites)

    return Bird(sprites), GameStartMessage(sprites), Score(sprites), CoinCounter(sprites)


bird, game_start_message, score, coin_counter = create_sprites()

while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        if event.type == column_create_event:
            column = Column(sprites)
            Coin(column, sprites)
        if event.type == pygame.KEYDOWN:
            print("key pressed:", event.key, "gameover:", gameover)
            if event.key == pygame.K_SPACE and not gamestarted and not gameover:
                gamestarted = True
                game_start_message.kill()
                pygame.time.set_timer(column_create_event, 1500)
            if event.key == pygame.K_ESCAPE and gameover:
                gameover = False
                gamestarted = False
                sprites.empty()
                current_bg = "day_background"
                bird, game_start_message, score, coin_counter = create_sprites()

        if not gameover:
            bird.handle_event(event)

    screen.fill(0)

    sprites.draw(screen)

    if gamestarted and not gameover:
        sprites.update()

    if bird.check_collision(sprites) and not gameover:
        gameover = True
        gamestarted = False
        GameOverMessage(sprites)
        pygame.time.set_timer(column_create_event, 0)
        assets.play_audio("hit")

    for sprite in sprites:
        if type(sprite) is Coin and not gameover and sprite.overlaps(bird):
            sprite.kill()
            coin_counter.value += 1
            coin_counter.create()
            assets.play_audio("coin")

    for sprite in sprites:
        if type(sprite) is Column and sprite.is_passed():
            score.value += 1
            assets.play_audio("point")

            new_bg = get_bg_name(score.value)
            if new_bg != current_bg:
                current_bg = new_bg
                for s in sprites:
                    if type(s) is Background:
                        s.image = pygame.transform.scale(assets.get_sprite(new_bg), (configs.SCREEN_WIDTH, configs.SCREEN_HEIGHT))

    pygame.display.flip()
    clock.tick(configs.FPS)

pygame.quit()
