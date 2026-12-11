<template>
  <Calendar ref="calendar" :guest-articles="guestArticles">
    <template #day-action="{ date }">
      <v-card elevation="0" style="border-radius:0px;" @click="openDialog(date)">
        <v-icon style="color:darkgray;vertical-align: middle;height: 100px;">
          mdi-plus
        </v-icon>
      </v-card>
    </template>
    <template #article-actions="{ article: selectedCard }">
      <p v-if="!user&&selectedCard.type=='firebase'" style="font-size: x-small; text-align: right; "> {{t('dialog.message')}}</p>
      <p v-if="user&&selectedCard.type=='firebase'" style="font-size: x-small; text-align: right; "><span v-if="user.uid==selectedCard.customData.userId">{{t('dialog.whoMessage')}}</span> {{t('dialog.loginMessage')}}<strong>{{user.displayName}}</strong></p>


      <v-card-actions v-if="user&&selectedCard.type=='firebase'&&user.uid==selectedCard.customData.userId" >
        <v-spacer></v-spacer>

        <v-btn elevation="1" class="bg-blue-darken-2" color="white" @click="loadArticleForEdit(selectedCard)">{{t('dialog.edit')}}</v-btn>

        <v-btn elevation="1" class="bg-red-darken-2" color="white" @click="openDeleteConfirm(selectedCard.key)">{{t('dialog.delete')}}</v-btn>


      </v-card-actions>
      <v-card-actions v-if="selectedCard.type === 'firebase'">
        <v-spacer />
        <v-btn v-if="!user" @click="signInWithGoogle"><v-icon>mdi-google</v-icon> {{ t('dialog.login') }}</v-btn>
        <v-btn v-else @click="logout">{{ t('dialog.logout') }}</v-btn>
      </v-card-actions>
    </template>
  </Calendar>

  <!--Firestore 登録ダイアログ-->
  <v-dialog v-model="dialog" persistent max-width="600px" @click:outside="dialog = false">
    <v-card class="pa-6">
      <div class="align-center">
        <v-card-title v-if="typeof selectedDate === 'string'" class="text-center text-h2 text--primary">
            {{ parseInt((selectedDate.toString()).slice(-2), 10)  }}
        </v-card-title>
      </div>
      <div class="align-center">
        <v-card-text class="text-center text-h6">
          {{ selectedDate.substring(0, 7)  }}
        </v-card-text>
      </div>
      <v-divider></v-divider>

      <v-card-text class="text-h6">
        {{t('dialog.dialogtitle')}}
      </v-card-text>

      <!-- 登録フォーム -->
      <v-card-text>
        <v-container>
          <v-row>
            <!-- Author Name -->
            <v-col cols="12">
              <v-text-field :label="t('dialog.author')+ '*'" required v-model="guestAuthor"  variant="outlined" dense></v-text-field>
            </v-col>

            <!-- Article Title -->
            <v-col cols="12">
              <v-text-field :label="t('dialog.title')+ '*'" required v-model="guestTitle"  variant="outlined" dense></v-text-field>
            </v-col>

            <!-- Article URL -->
            <v-col cols="12">
              <v-text-field :label="t('dialog.url')" required v-model="guestUrl"  variant="outlined" dense></v-text-field>
            </v-col>


            <!-- Article URL -->
            <v-col cols="12">
              <v-textarea :label="t('dialog.summary')" required v-model="guestSummary"  rows="3" variant="outlined" dense></v-textarea>
            </v-col>


          </v-row>
        </v-container>
      </v-card-text>

      <p v-if="!user" style="font-size: x-small; text-align: right; "> {{t('dialog.message')}}</p>
      <p v-if="user" style="font-size: x-small; text-align: right; "> {{t('dialog.loginMessage')}}<strong>{{user.displayName}}</strong></p>

      <v-card-actions>
        <v-spacer></v-spacer>
        <!-- Googleでサインインするボタン -->
        <v-btn  v-if="!user" elevation="1" class="bg-black" color="white"  @click="signInWithGoogle"><v-icon class="mx-1" size="small">mdi-google</v-icon> {{t('dialog.login')}}</v-btn>
        <v-btn  v-if="user" elevation="1" class="bg-black" color="white"  @click="logout"><v-icon class="mx-1" size="small">mdi-google</v-icon> {{t('dialog.logout')}}</v-btn>

        <!-- Close Button -->
        <v-btn  elevation="1" class="bg-black" color="white"  @click="dialog = false">
          {{t('dialog.close')}}
        </v-btn>

        <!-- Register Button -->
        <v-btn v-if="user" :disabled="!guestAuthor||!guestTitle" elevation="1" class="bg-black" color="white"  @click="registerArticle">
          {{t('dialog.register')}}
        </v-btn>
      </v-card-actions>
    </v-card>

  </v-dialog>

  <!--情報編集ダイアログ-->
  <v-dialog v-model="editDialog" max-width="600px">
    <v-card class="pa-6">
      <v-card-title class="headline">{{t('dialog.edit')}}</v-card-title>
      <v-card-text>
        <v-container>
          <v-row>
            <!-- Author Name -->
            <v-col cols="12">
              <v-text-field :label="t('dialog.author')+ '*'" required v-model="guestAuthor"  variant="outlined" dense></v-text-field>
            </v-col>

            <!-- Article Title -->
            <v-col cols="12">
              <v-text-field :label="t('dialog.title')+ '*'" required v-model="guestTitle"  variant="outlined" dense></v-text-field>
            </v-col>

            <!-- Article URL -->
            <v-col cols="12">
              <v-text-field :label="t('dialog.url')" required v-model="guestUrl"  variant="outlined" dense></v-text-field>
            </v-col>


            <!-- Article URL -->
            <v-col cols="12">
              <v-textarea :label="t('dialog.summary')" required v-model="guestSummary"  rows="3" variant="outlined" dense></v-textarea>
            </v-col>
          </v-row>
        </v-container>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn elevation="1" class="bg-grey-darken-2" color="white" @click="editDialog = false">{{t('dialog.cancel')}}</v-btn>
        <v-btn elevation="1" class="bg-blue-darken-2" :disabled="!guestAuthor||!guestTitle" color="white" @click="updateArticle">{{t('dialog.update')}}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-dialog v-model="deleteConfirmDialog" persistent max-width="400">
    <v-card class="pa-6">
      <v-card-title class="headline">{{t('dialog.deleteTitle')}}</v-card-title>
      <v-card-text>{{t('dialog.deleteMessage')}}</v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn class="bg-grey-darken-2" color="white"  @click="deleteConfirmDialog = false">{{t('dialog.cancel')}}</v-btn>
        <v-btn class="bg-red-darken-2" color="white"  @click="confirmDelete">{{t('dialog.delete')}}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { addDoc, collection, deleteDoc, doc, getDocs, getFirestore, serverTimestamp, updateDoc } from 'firebase/firestore';
import Calendar from './Calendar.vue';
import firebaseConfig from '../firebaseConfig';
import type { CalendarAttribute } from '@/store/types';

const { t } = useI18n();
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const entries = collection(getFirestore(app), 'myCollection');
const user = shallowRef(auth.currentUser);
const unsubscribe = onAuthStateChanged(auth, current => { user.value = current; });
onUnmounted(unsubscribe);

const calendar = ref<InstanceType<typeof Calendar>>();
const guestArticles = ref<CalendarAttribute[]>([]);
const selectedDate = ref('');
const dialog = ref(false);
const editDialog = ref(false);
const deleteConfirmDialog = ref(false);
const editing = ref<CalendarAttribute>();
const deletingId = ref('');
const guestAuthor = ref('');
const guestTitle = ref('');
const guestUrl = ref('');
const guestSummary = ref('');

function signInWithGoogle() {
  return signInWithPopup(auth, new GoogleAuthProvider());
}
function logout() {
  return signOut(auth);
}

async function loadEntries() {
  const snapshot = await getDocs(entries);
  guestArticles.value = snapshot.docs.map(entry => {
    const data = entry.data();
    return {
      key: entry.id, type: 'firebase', dates: data.date,
      customData: {
        title: { ja: data.title, en: data.title },
        summary: { ja: data.summary, en: data.summary },
        author: data.author, userId: data.userId, icon: data.icon,
        thumbnailUrl: '', articleUrl: data.url, class: 'text-black'
      }
    };
  });
}
onMounted(loadEntries);

function openDialog(date: string) {
  selectedDate.value = date;
  guestAuthor.value = '';
  guestTitle.value = '';
  guestUrl.value = '';
  guestSummary.value = '';
  dialog.value = true;
}

function articleFields() {
  return {
    author: guestAuthor.value, title: guestTitle.value, summary: guestSummary.value,
    url: guestUrl.value, timestamp: serverTimestamp()
  };
}

async function registerArticle() {
  if (!user.value) return;
  await addDoc(entries, {
    ...articleFields(), date: selectedDate.value, userId: user.value.uid, icon: user.value.photoURL
  });
  dialog.value = false;
  await loadEntries();
}

function loadArticleForEdit(article: CalendarAttribute) {
  editing.value = article;
  guestAuthor.value = article.customData.author;
  guestTitle.value = article.customData.title.en;
  guestUrl.value = article.customData.articleUrl;
  guestSummary.value = article.customData.summary.en;
  editDialog.value = true;
}
async function updateArticle() {
  if (!editing.value || !user.value || user.value.uid !== editing.value.customData.userId) return;
  await updateDoc(doc(entries, editing.value.key), articleFields());
  editDialog.value = false;
  calendar.value?.closeDetails();
  await loadEntries();
}
function openDeleteConfirm(id: string) {
  deletingId.value = id;
  deleteConfirmDialog.value = true;
}
async function confirmDelete() {
  const entry = guestArticles.value.find(article => article.key === deletingId.value);
  if (!entry || !user.value || user.value.uid !== entry.customData.userId) return;
  await deleteDoc(doc(entries, entry.key));
  deleteConfirmDialog.value = false;
  calendar.value?.closeDetails();
  await loadEntries();
}
</script>
