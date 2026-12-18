[
  // Relevance picks the scorer cannot reach from the question/whyOrig words
  // alone (verified verbatim in the passage/transcript; frag is unique
  // across all 1,772 EN questions). Each entry names the reason.
  // 57q1: letter-item pick tied on score; the intro sentence won by index.
  { frag: __MUSE_LEAF_0__, ev: __MUSE_LEAF_1__ },
  // 120q4: correct sentence ties with the topic sentence; "doors"~"door"
  // needs a plural->singular match the scorer does not do.
  { frag: __MUSE_LEAF_2__, ev: __MUSE_LEAF_3__ },
  // 136q4: intro sentence ties with the final-step sentence.
  { frag: __MUSE_LEAF_4__, ev: __MUSE_LEAF_5__ },
  // 107q0: topic words ("diary", "keeping") outscore the answer word "tool".
  { frag: __MUSE_LEAF_6__, ev: __MUSE_LEAF_7__ },
  // 107q4: "honesty"/"regularity" do not match "honest"/"regular" (noun~adj).
  { frag: __MUSE_LEAF_8__, ev: __MUSE_LEAF_9__ },
  // 173q1: "museum"/"visitors" outscore the key word "free".
  { frag: __MUSE_LEAF_10__, ev: __MUSE_LEAF_11__ },
  // 122q3: both river sentences tie; only the factory one states the contrast.
  { frag: __MUSE_LEAF_12__, ev: __MUSE_LEAF_13__ },
  // 78q1: False TFNG - the evidence contradicts ("red" vs "blue") so it
  // shares no content word with the statement.
  { frag: __MUSE_LEAF_14__, ev: __MUSE_LEAF_15__ },
  // 80q1: False TFNG - the key is under the tree, not in the school bag;
  // the whyOrig paragraph reference points at the looking, not the finding.
  { frag: __MUSE_LEAF_16__, ev: __MUSE_LEAF_17__ },
  // 64q1: False TFNG - "open every day except Sunday" ties with the
  // opening-hours sentence; only the first states the Sunday exception.
  { frag: __MUSE_LEAF_18__, ev: __MUSE_LEAF_19__ },
  // 79q0: the identity link spans two sentences ("elder brother" + name).
  { frag: __MUSE_LEAF_20__, ev: __MUSE_LEAF_21__ },
  // 29q4: topic words ("birthday", "cake") outscore the answer word "daughter".
  { frag: __MUSE_LEAF_22__, ev: __MUSE_LEAF_23__ },
  // --- score 8-9 skim (v286 step 3): 10 more relevance picks ---
  // 68q2: answer is a compound (fish + herons + ducks); the pick covered
  // only the fish sentence. Two-sentence window.
  { frag: __MUSE_LEAF_24__, ev: __MUSE_LEAF_25__ },
  // 76q4: the pick was the paragraph topic sentence; the proof is the
  // online-orders + bicycle-delivery sentence inside paragraph E.
  { frag: __MUSE_LEAF_26__, ev: __MUSE_LEAF_27__ },
  // 83q2: answer names two scorers (Minh and Tuan); the pick named one.
  { frag: __MUSE_LEAF_28__, ev: __MUSE_LEAF_29__ },
  // 144q4: "Lan wants to make a cake for Mum" does not show Mum likes it;
  // Mum's own words do.
  { frag: __MUSE_LEAF_30__, ev: __MUSE_LEAF_31__ },
  // 8q1: the pick was the name sentence; the reason is the work sentence.
  { frag: __MUSE_LEAF_32__, ev: __MUSE_LEAF_33__ },
  // 17q4: the pick was the opening-time question; the answer is the
  // closed-on-Sunday reply.
  { frag: __MUSE_LEAF_34__, ev: __MUSE_LEAF_35__ },
  // 22q2: the pick was the interviewer's question; the answer is the
  // candidate's reply.
  { frag: __MUSE_LEAF_36__, ev: __MUSE_LEAF_37__ },
  // 108q0: the pick was the generic help request; the need is "how to start".
  { frag: __MUSE_LEAF_38__, ev: __MUSE_LEAF_39__ },
  // 138q0: the pick listed both shows; the choice is the 7:30 sentence.
  { frag: __MUSE_LEAF_40__, ev: __MUSE_LEAF_41__ },
  // 141q1: the pick listed all three menus; the choice is the Menu B sentence.
  { frag: __MUSE_LEAF_42__, ev: __MUSE_LEAF_43__ },
]