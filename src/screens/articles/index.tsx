import React from "react";
import { FlatList, ListRenderItemInfo, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Article, Footer, Header, PageHead, PromptHeading, ThemeText } from "@/components";
import { useAsync } from "@/hooks";
import useGoBack from "@/hooks/use-go-back";
import { getArticles } from "@/services";
import { snapshotArticles } from "@/content";
import { useTheme } from "@/context";
import Enter from "@/components/enter";
import { Article as ArticleData } from "@/types";
import { commonStyles } from "@/common";
import styles from "./styles";

function keyExtractor(item: ArticleData) {
  return item.id.toString();
}

function renderItemSeparator() {
  return <View style={styles.itemSeparator} />;
}

function renderArticle({ item, index }: ListRenderItemInfo<ArticleData>) {
  return (
    <Enter index={index}>
      <Article article={item} priority={index === 0} />
    </Enter>
  );
}

function Articles() {
  const onBack = useGoBack();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { data: articles, error } = useAsync<ArticleData[]>(
    getArticles,
    snapshotArticles,
    snapshotArticles.length > 0,
  );

  return (
    <SafeAreaView
      edges={["right", "bottom", "left"]}
      style={[commonStyles.flex, { backgroundColor: theme.screenBackground }]}
    >
      <PageHead
        title="Articles"
        path="/articles"
        description="Articles by Arber Haxhimusa on React Native and Expo."
      />
      <StatusBar style={theme.theme === "dark" ? "light" : "dark"} />
      <View style={{ paddingTop: insets.top }}>
        <Header title="~/articles" leftIcon="back" onLeftPress={onBack} />
      </View>
      {error !== "" ? (
        <View style={[commonStyles.flex, commonStyles.center, commonStyles.horizontalPadding]}>
          <ThemeText style={commonStyles.errorText} text={error} />
        </View>
      ) : (
        <FlatList
          dataSet={{ gutter: "" }}
          style={commonStyles.horizontalPadding}
          data={articles}
          keyExtractor={keyExtractor}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <PromptHeading command="ls ./articles" count={articles.length} first />
          }
          ItemSeparatorComponent={renderItemSeparator}
          renderItem={renderArticle}
          ListFooterComponent={Footer}
        />
      )}
    </SafeAreaView>
  );
}

export default Articles;
