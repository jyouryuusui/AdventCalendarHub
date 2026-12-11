<template>
    <v-container fluid>

      <v-row justify="center">
      <v-col cols="12" md="10" lg="8">
        <div class="text-center section">
          <v-row>
            <!-- タイトル -->
            <v-col cols="12">
            <h2 class="h2">Houdini Advent Calendar</h2>
            </v-col>

          </v-row>

          <v-col cols="12">
            <!-- 年タグ表示 -->
            <div class="tags">
              <v-chip
                v-for="tag in calendartags.split(' ')"
                class="tagschip"
                :key="tag"
                size="x-small"
                @click="handleTipClick(tag)"
              >
                {{ tag }}
              </v-chip>
            </div>
          </v-col>

          <!--/////////////// カレンダー ///////////////-->
          
          <v-calendar
            class="custom-calendar"
            :attributes="attributes"
            style="max-width: 800px;"
            ref="calendar"
            :initial-page="initialPage"
            :locale="locale"
          >

            <!-- カレンダー内の1日分テンプレート -->
            <template v-slot:day-content="{ day, attributes }">
              <v-row>
                <v-col cols="12" style="width:100%;min-width:120px;">
                  <v-card 
                    elevation="0"
                    outlined
                    style="border-radius: 0;width:100%;min-height: 120px;"
                  >  
                    <div style="width:100%;min-height:120px;background-color:fff;">
                      <div>
                        <span class="">{{ day.day }}</span>
                      </div>
                      
                      <p
                        v-for="attr in attributes"
                        :key="attr.key"
                        class=""
                        :class="attr.customData.class"
                      >
                        <div class="" style=" width:100%;padding:2px;">
                          <!-- 記事情報カード -->
                          <v-card
                            size="x-small"
                            elevation="0"
                            :class="getCardClass(attr.type)"
                            style="font-size: 0.7em;padding:1px;border: 1px solid #e2e8f0;"
                            @click="showDetails(attr)"
                          >
                              <!-- サムネイル画像 -->

                              <div v-if="attr.customData.thumbnailUrl!=''">
                                <v-img v-if="locale=='en'" :src="'thumbnail/'+attr.customData.thumbnailUrl" aspect-ratio="1" class="calendar-thumbnail centered-image"></v-img>
                                <v-img v-else :src="'../thumbnail/'+attr.customData.thumbnailUrl" aspect-ratio="1" class="calendar-thumbnail centered-image"></v-img>
                              </div>


                              <!-- タイトルと作者名 -->
                              <div>
                                <span>{{ attr.customData.title[locale] }}</span>
                              </div>
                              <div class="avatar-margin">
                                <span>
                                  <v-avatar v-if="attr.type=='firebase'&&attr.customData.icon!=''" size="12">
                                    <v-img :src="attr.customData.icon"></v-img>
                                  </v-avatar>

                                  <v-avatar v-else-if="attr.customData.icon!=''" size="12">
                                    <v-img v-if="locale=='en'" :src="'icon/'+attr.customData.icon"></v-img>
                                    <v-img v-else :src="'../icon/'+attr.customData.icon"></v-img>
                                  </v-avatar>

                                  <span v-if="attr.type=='firebase'" >
                                  @{{ attr.customData.author }}
                                  </span>
                                  <span v-else class="mx-1">
                                  {{ attr.customData.author }}
                                  </span>
                                  
                                
                                </span>
                              </div>

                          </v-card>
                        </div>
                      </p>

                      <slot v-if="day.day <= 25 && day.month === 12 && day.year === eventYear"
                        name="day-action" :date="day.id" />

                    </div>
                  </v-card>
                </v-col>
              </v-row>
            </template>
          </v-calendar>
        </div>
      </v-col>
    </v-row>

    <!--情報詳細閲覧・遷移前確認ダイアログ-->
    <v-dialog v-if="selectedCard!=null" v-model="hrefDialog" persistent max-width="600px" @click:outside="closeDetails">
      
      <v-card class="pa-10">
        
         <!-- これは何日かを示すタイトル -->
        <div class="align-center">
          <v-card-title v-if="typeof selectedCard.dates === 'string'" class="text-center text-h2 text--primary">
              {{ parseInt((selectedCard.dates.toString()).slice(-2), 10)  }}
          </v-card-title>
        </div>
        <div class="align-center">

          <v-card-text class="text-center text-h6">
            {{ (selectedCard.dates.toString()).substring(0, 7)  }}
          </v-card-text>
        </div>

        <!-- サムネイル画像 -->
        <!-- すでに登録されている静的データ -->
        <div v-if="selectedCard.type=='json'&&selectedCard.customData.thumbnailUrl!=''">
          <a  :href="selectedCard.customData.articleUrl" target="_blank" rel="noopener noreferrer">
            <v-img v-if="locale=='en'" :src="'thumbnail/'+selectedCard.customData.thumbnailUrl" aspect-ratio="1" class="dialog-thumbnail centered-image"></v-img>
            <v-img v-else :src="'../thumbnail/'+selectedCard.customData.thumbnailUrl" aspect-ratio="1" class="dialog-thumbnail centered-image"></v-img>
          </a>
        </div>


        <!-- タイトル -->
        <v-card-text class="text-h6">
          <div class="py-1">
            <a  :href="selectedCard.customData.articleUrl" class="title" target="_blank" rel="noopener noreferrer">
            <strong>{{ selectedCard.customData.title[locale] }}</strong>
            </a>
          </div>
        </v-card-text>
        <v-divider></v-divider>

        <v-card-text>
          <v-container>
            <v-row cols="12">
              <v-card-text>
                {{selectedCard.customData.summary[locale]}}
              </v-card-text>
            </v-row>
            <v-row cols="12">
              <!-- Author Name -->
                <v-card-text style="text-align: right;">
                  
                  
                  <!--v-avatar v-if="selectedCard.customData.icon!=''" size="20">
                    <v-img v-if="locale=='en'" :src="'icon/'+selectedCard.customData.icon"></v-img>
                    <v-img v-else :src="'../icon/'+selectedCard.customData.icon"></v-img>
                  </v-avatar-->

                  <v-avatar v-if="selectedCard.type=='firebase'&&selectedCard.customData.icon!=''" size="20">
                    <v-img :src="selectedCard.customData.icon"></v-img>
                  </v-avatar>

                  <v-avatar v-else-if="selectedCard.customData.icon!=''" size="20">
                    <v-img v-if="locale=='en'" :src="'icon/'+selectedCard.customData.icon"></v-img>
                    <v-img v-else :src="'../icon/'+selectedCard.customData.icon"></v-img>
                  </v-avatar>

                  <span v-if="selectedCard.type=='firebase'" >
                  @{{ selectedCard.customData.author }}
                  </span>
                  <span v-else class="mx-1">
                  {{ selectedCard.customData.author }}
                  </span>
                  <a v-if="selectedCard.customData.twitterUrl" :href="selectedCard.customData.twitterUrl"
                    :aria-label="selectedCard.customData.author + ' (X)'" target="_blank" rel="noopener noreferrer">X</a>
                </v-card-text>
              </v-row>
              <v-row cols="12">

                <v-card-text  v-if="isValidHttpUrl(selectedCard.customData.articleUrl)">
                  <a :href="selectedCard.customData.articleUrl"  class="link-text" target="_blank">{{selectedCard.customData.articleUrl}}</a>
                </v-card-text>
                <v-card-text  v-else>
                  {{selectedCard.customData.articleUrl}}
                </v-card-text>

            </v-row>
          </v-container>
        </v-card-text>

        <slot name="article-actions" :article="selectedCard" />
        <v-card-actions>
          <v-spacer></v-spacer>

          <!-- Close Button -->

          <v-btn  elevation="1" class="bg-black" color="white" @click="hrefDialog = false">
            {{t('dialog.close')}}
          </v-btn>

          <!-- Register Button -->
          <v-btn  elevation="1" class="bg-blue-darken-2" color="white" v-if="selectedCard.customData.articleUrl && isValidHttpUrl(selectedCard.customData.articleUrl)" :href="selectedCard.customData.articleUrl" target="_blank">
            {{t('dialog.launch')}}
          </v-btn>

        </v-card-actions>
      </v-card>
    </v-dialog>

  </v-container>



</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useStore } from 'vuex';
import 'v-calendar/style.css';
import type { CalendarAttribute, State } from '@/store/types';

const props = defineProps<{ guestArticles?: CalendarAttribute[] }>();
const store = useStore<State>();
const { t, locale } = useI18n();
const calendartags = computed(() => store.state.config.calendarTags);
const calendar = ref<{ move(page: { year: number; month: number }): Promise<void> }>();
const today = new Date();
const eventYear = today.getMonth() < 10 ? today.getFullYear() - 1 : today.getFullYear();
const initialPage = { month: 12, year: eventYear };

const attributes = computed(() => {
  const articles = store.state.articles.map((article) => ({
    key: String(article.articleId),
    type: 'json',
    dates: article.creationDate,
    customData: {
      title: article.title,
      summary: article.summary,
      author: article.author.name,
      twitterUrl: article.author.twitterUrl,
      userId: '',
      icon: article.author.icon,
      articleUrl: article.articleUrl,
      thumbnailUrl: article.thumbnailUrl,
      class: 'text-black'
    }
  }));
  return [...articles, ...(props.guestArticles ?? [])];
});

onMounted(() => store.dispatch('fetchArticles'));

function handleTipClick(year: string) {
  return calendar.value?.move({ year: Number(year), month: 12 });
}

const selectedCard = ref<CalendarAttribute>();
const hrefDialog = ref(false);
function showDetails(article: CalendarAttribute) {
  selectedCard.value = article;
  hrefDialog.value = true;
}
function closeDetails() {
  hrefDialog.value = false;
}
defineExpose({ closeDetails });

function getCardClass(type:string) {
  if (type == 'json') {
    return 'background-color-json'; // JSONデータ用のクラス
  } else if (type == 'firebase') {
    return 'background-color-firebase'; // Firebaseデータ用のクラス
  }
}

function isValidHttpUrl(string: string): boolean {
  let url;
  try {
    url = new URL(string);
  } catch (_) {
    return false;  
  }
  return url.protocol === 'http:' || url.protocol === 'https:';
}

</script>

<style lang="postcss" scoped>
.custom-calendar {
  max-width: 100%; /* 幅を親要素に合わせる */
  overflow-x: auto; /* 横スクロールを有効にする */
}
.v-calendar .day-content {
  overflow: hidden; /* はみ出た内容を非表示 */
  text-overflow: ellipsis; /* はみ出た内容を省略記号で表示 */
}
/deep/ .vc-day{
  border: 1px solid #f5f5f5;
}
/deep/ .custom-calendar.vc-container {
  --vc-border: #f5f5f5;
}
/deep/ .vc-arrow.vc-prev.vc-focus, /deep/ .vc-arrow.vc-next.vc-focus {
  color: black;            /* 例: テキスト色を白に設定 */
}
.ex-arrow{
  margin:2px;
  width:30px;
  height: 30px;
  padding-top: 2px;
}
.ex-arrow:hover {
  background-color: #e2e8f0;
  border-radius: 5px;
  }


.image-container {
  text-align: center; /* コンテナを中央揃えにする */
}

.centered-image {
  margin-top: 4px;
  margin-bottom: 2px;
  margin-left: auto; /* 左側のマージンを自動に設定 */
  margin-right: auto; /* 右側のマージンを自動に設定 */

}
  .calendar-thumbnail {
    width: 60px;
    height: 60px;
  }
  
  
  .dialog-thumbnail{
    width: 250px;
    height: 250px;
  }

  .avatar-margin{
    margin:12px 0;
  }


.background-color-json {
  background-color: #f5f5f5; /* 例: JSONデータ用の色 */
}

.background-color-firebase {
  background-color: #e2e8f0; /* 例: Firebaseデータ用の色 */
}

.link-text {
  color: #1976D2; /* Vuetify のプライマリカラー */
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}
.title {
  font-size: 1em;
  font-weight: bold;
  cursor: pointer;
  color: black; 
  text-decoration: none;
}
.title:hover {
  color: black;
  text-decoration: none;
}
</style>
