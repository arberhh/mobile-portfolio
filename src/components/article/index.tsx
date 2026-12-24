import React from "react";
import { Text, View } from "react-native";
import { Image } from "expo-image";
import { useTheme } from "@/context";
import { commonStyles } from "@/common";
import { cardElevation } from "@/themes";
import { Article as ArticleData } from "@/types";
import ExternalLink from "../external-link";
import Icon from "../icon";
import PressScale from "../press-scale";
import styles from "./styles";

interface ArticleProps {
  article: ArticleData;
  // For the first card: its banner is the page's largest paint.
  priority?: boolean;
}

// Fixed locale and time zone, so the server and the browser render the same date.
function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    year: "numeric",
  });
}

// Same card as Project (hover and press are PROJECT_CARD_CSS on `data-card`),
// but it opens the article on X.
function Article({ article, priority = false }: ArticleProps) {
  const { theme } = useTheme();
  const { title, description, url, banner_url, published_at } = article;

  return (
    <PressScale>
      {({ onPressIn, onPressOut }) => (
        <ExternalLink
          url={url}
          dataSet={{ card: theme.theme }}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          accessibilityRole="link"
          accessibilityLabel={`${title} Read on X`}
          style={[
            styles.container,
            cardElevation[theme.theme],
            { backgroundColor: theme.cardBackground },
          ]}
        >
          {/* Clipping lives on an inner view: overflow hidden on the shadowed
          view would hide the iOS shadow. */}
          <View style={styles.clip}>
            <Image
              source={{ uri: banner_url }}
              contentFit="cover"
              transition={200}
              priority={priority ? "high" : "normal"}
              loading={priority ? "eager" : undefined}
              alt=""
              style={[styles.image, { backgroundColor: theme.surfaceRaised }]}
            />
            <View style={[styles.hairline, { backgroundColor: theme.line }]} />
            <View dataSet={{ inset: "" }} style={styles.body}>
              <Text style={[commonStyles.h2, { color: theme.text }]}>{title}</Text>
              <Text style={[commonStyles.meta, styles.meta, { color: theme.textSecondary }]}>
                {formatDate(published_at)}
              </Text>
              <Text
                dataSet={{ measure: "" }}
                style={[commonStyles.body, styles.description, { color: theme.textSecondary }]}
              >
                {description}
              </Text>
              <View style={[styles.footer, { borderTopColor: theme.line }]}>
                <Text style={[styles.link, { color: theme.textSecondary }]} numberOfLines={1}>
                  {url.replace("https://", "")}
                </Text>
                <Icon name="open-outline" size={18} color={theme.color} />
              </View>
            </View>
          </View>
        </ExternalLink>
      )}
    </PressScale>
  );
}

export default Article;
