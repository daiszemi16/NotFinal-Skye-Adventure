import pygame.sprite

import assets
import configs
from layer import Layer


class Background(pygame.sprite.Sprite):
    def __init__(self, index, *groups):
        super().__init__()
        self._layer = Layer.BACKGROUND
        self.image = pygame.transform.scale(assets.get_sprite("day_background"), (configs.SCREEN_WIDTH, configs.SCREEN_HEIGHT))
        self.rect = self.image.get_rect(topleft=(configs.SCREEN_WIDTH * index, 0))

        self.add(*groups)

    def update(self):
        self.rect.x -= 1

        if self.rect.right <= 0:
            self.rect.x = configs.SCREEN_WIDTH