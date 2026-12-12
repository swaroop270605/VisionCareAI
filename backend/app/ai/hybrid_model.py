import torch
import torch.nn as nn

from torchvision.models import (
    vgg16,
    VGG16_Weights,
    efficientnet_b0,
    EfficientNet_B0_Weights
)


class VGG16EfficientNetHybrid(nn.Module):

    def __init__(self, num_classes=4):

        super().__init__()

        # ==================================================
        # VGG16 BACKBONE
        # ==================================================

        self.vgg = vgg16(
            weights=None
        )

        # VGG is used ONLY for feature extraction.
        # Its original classifier is not required.
        for param in self.vgg.classifier.parameters():
            param.requires_grad = False

        # Freeze all VGG convolutional layers first.
        for param in self.vgg.features.parameters():
            param.requires_grad = False

        # Fine-tune VGG Block 4 and Block 5.
        for param in self.vgg.features[17:].parameters():
            param.requires_grad = True

        # VGG feature output = 512 channels
        self.vgg_pool = nn.AdaptiveAvgPool2d((1, 1))


        # ==================================================
        # EFFICIENTNET-B0 BACKBONE
        # ==================================================

        self.efficientnet = efficientnet_b0(
            weights=None
        )

        # EfficientNet is used ONLY for feature extraction.
        # Its original classifier is not required.
        for param in self.efficientnet.classifier.parameters():
            param.requires_grad = False

        # Freeze all EfficientNet feature layers first.
        for param in self.efficientnet.features.parameters():
            param.requires_grad = False

        # Fine-tune the final EfficientNet feature blocks.
        for param in self.efficientnet.features[-3:].parameters():
            param.requires_grad = True

        # EfficientNet-B0 feature output = 1280 channels
        self.efficient_pool = nn.AdaptiveAvgPool2d((1, 1))


        # ==================================================
        # VGG FEATURE PROJECTION
        # ==================================================

        self.vgg_projection = nn.Sequential(

            nn.Linear(
                512,
                256
            ),

            nn.ReLU(inplace=True),

            nn.Dropout(0.30)
        )


        # ==================================================
        # EFFICIENTNET FEATURE PROJECTION
        # ==================================================

        self.efficient_projection = nn.Sequential(

            nn.Linear(
                1280,
                256
            ),

            nn.ReLU(inplace=True),

            nn.Dropout(0.30)
        )


        # ==================================================
        # FEATURE FUSION
        # ==================================================

        # 256 VGG features
        # +
        # 256 EfficientNet features
        # =
        # 512 fused features

        self.fusion = nn.Sequential(

            nn.Linear(
                512,
                256
            ),

            nn.ReLU(inplace=True),

            nn.Dropout(0.40)
        )


        # ==================================================
        # FINAL CLASSIFIER
        # ==================================================

        self.classifier = nn.Linear(
            256,
            num_classes
        )


    def forward(self, x):

        # ==================================================
        # VGG16 FEATURE EXTRACTION
        # ==================================================

        vgg_features = self.vgg.features(x)

        vgg_features = self.vgg_pool(
            vgg_features
        )

        vgg_features = torch.flatten(
            vgg_features,
            1
        )

        vgg_features = self.vgg_projection(
            vgg_features
        )


        # ==================================================
        # EFFICIENTNET FEATURE EXTRACTION
        # ==================================================

        efficient_features = self.efficientnet.features(x)

        efficient_features = self.efficient_pool(
            efficient_features
        )

        efficient_features = torch.flatten(
            efficient_features,
            1
        )

        efficient_features = self.efficient_projection(
            efficient_features
        )


        # ==================================================
        # FEATURE FUSION
        # ==================================================

        combined_features = torch.cat(
            [
                vgg_features,
                efficient_features
            ],
            dim=1
        )


        # ==================================================
        # FUSION LAYER
        # ==================================================

        fused_features = self.fusion(
            combined_features
        )


        # ==================================================
        # FINAL PREDICTION
        # ==================================================

        output = self.classifier(
            fused_features
        )

        return output
