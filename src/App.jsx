import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import "./App.css";

const dayNames = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
];

const getWeekStart = (offset = 0) => {
  const today = new Date();
  const start = new Date(today);
  const daysSinceSaturday = (today.getDay() + 1) % 7;

  start.setDate(today.getDate() - daysSinceSaturday + offset * 7);
  start.setHours(0, 0, 0, 0);

  return start;
};

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function App() {
  const [selectedDay, setSelectedDay] = useState(() => {
    const saved = localStorage.getItem("yamipick-selected-day");
    return saved !== null ? Number(saved) : 0;
  });
  useEffect(() => {
    localStorage.setItem("yamipick-selected-day", selectedDay);
  }, [selectedDay]);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedWeekStart, setSelectedWeekStart] = useState(getWeekStart());
  const [selectedMonth, setSelectedMonth] = useState("");
  const monthOptions = (() => {
    const months = [];
    const seen = new Set();

    const getPersianYear = (date) => {
      const year = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        year: "numeric",
      }).format(date);

      return Number(
        year.replace(/[۰-۹]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit)),
      );
    };

    const currentPersianYear = getPersianYear(new Date());
    const date = new Date(2026, 0, 1);

    while (true) {
      const parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        month: "long",
        year: "numeric",
      }).formatToParts(date);

      const month = parts.find((p) => p.type === "month").value;
      const year = parts.find((p) => p.type === "year").value;
      const numericYear = getPersianYear(date);
      const key = `${year}-${month}`;

      if (numericYear > currentPersianYear) break;

      if (numericYear >= 1405 && !seen.has(key)) {
        seen.add(key);

        months.push({
          value: key,
          label: `${month} ${year}`,
          date: new Date(date),
        });
      }

      date.setDate(date.getDate() + 1);
    }

    return months;
  })();
  const [activeTab, setActiveTab] = useState("home");
  const [modalDay, setModalDay] = useState(0);

  const [meals, setMeals] = useState(() => {
    const savedMeals = localStorage.getItem("yamipick-meals");
    const parsedMeals = savedMeals ? JSON.parse(savedMeals) : {};
    const migratedMeals = { ...parsedMeals };

    dayNames.forEach((_, index) => {
      const date = getWeekStart(0);
      date.setDate(date.getDate() + index);

      const dateKey = getDateKey(date);

      ["lunch", "dinner"].forEach((type) => {
        const oldKey = `${index}-${type}`;
        const newKey = `${dateKey}-${type}`;

        if (
          parsedMeals[oldKey] &&
          !Object.prototype.hasOwnProperty.call(migratedMeals, newKey)
        ) {
          migratedMeals[newKey] = parsedMeals[oldKey];
        }
      });
    });

    return Object.fromEntries(
      Object.entries(migratedMeals).map(([key, value]) => [
        key,
        Array.isArray(value) ? value : value ? [value] : [],
      ]),
    );
  });

  const [foods, setFoods] = useState(() => {
    const savedFoods = localStorage.getItem("yamipick-foods");
    return savedFoods ? JSON.parse(savedFoods) : [];
  });
  const [statsPeriod, setStatsPeriod] = useState("week");
  const [foodRecords, setFoodRecords] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [searchRecipe, setSearchRecipe] = useState("");
  const [recipeModal, setRecipeModal] = useState(false);
  const [editingRecipeId, setEditingRecipeId] = useState(null);
  const [recipeName, setRecipeName] = useState("");
  const [recipeIngredients, setRecipeIngredients] = useState([""]);
  const [recipeSteps, setRecipeSteps] = useState([""]);

  const [recipeCookTime, setRecipeCookTime] = useState("");
  const [recipeServings, setRecipeServings] = useState("2");
  const [recipeFoodId, setRecipeFoodId] = useState("");
  const [searchFood, setSearchFood] = useState("");
  const [shoppingList, setShoppingList] = useState(() => {
    const savedList = localStorage.getItem("yamipick-shopping");
    return savedList ? JSON.parse(savedList) : [];
  });

  const [newShoppingItem, setNewShoppingItem] = useState("");
  const [newFood, setNewFood] = useState("");
  const [modal, setModal] = useState(null);
  const [foodName, setFoodName] = useState("");
  const [foodName2, setFoodName2] = useState("");
  const [addToFoodBank, setAddToFoodBank] = useState(true);
  const suggestions = foods.filter((food) =>
    food.toLowerCase().startsWith(foodName.trim().toLowerCase()),
  );
  const [selectedFood, setSelectedFood] = useState("");
  const [assignmentMeal, setAssignmentMeal] = useState("lunch");
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [authMode, setAuthMode] = useState("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [households, setHouseholds] = useState([]);
  const [activeHousehold, setActiveHousehold] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataMessage, setDataMessage] = useState("");
  const [householdBusy, setHouseholdBusy] = useState(false);
  const [householdMessage, setHouseholdMessage] = useState("");
  const [householdName, setHouseholdName] = useState("");
  const [householdLoading, setHouseholdLoading] = useState(true);
  const [inviteCodeInput, setInviteCodeInput] = useState("");
  const [showAccount, setShowAccount] = useState(false);

  const [copiedInviteCode, setCopiedInviteCode] = useState(null);
  const weekDays = dayNames.map((name, index) => {
    const date = new Date(selectedWeekStart);
    date.setDate(date.getDate() + index);

    return {
      name,
      date: new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        day: "numeric",
        month: "long",
      }).format(date),
      dayNumber: new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        day: "numeric",
      }).format(date),
      key: getDateKey(date),
    };
  });

  const weekParts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    month: "long",
    year: "numeric",
  }).formatToParts(selectedWeekStart);

  const weekMonth = weekParts.find((part) => part.type === "month").value;
  const weekYear = weekParts.find((part) => part.type === "year").value;

  const weekTitle = `${weekMonth} ${weekYear}`;
  const days = weekDays;
  const loadHouseholds = async (userId) => {
    if (!userId) {
      setHouseholds([]);
      setActiveHousehold(null);
      setHouseholdLoading(false);
      return [];
    }

    setHouseholdLoading(true);

    try {
      const { data, error } = await supabase
        .from("household_members")
        .select("household_id, role, households(id, name, invite_code)")
        .eq("user_id", userId);

      if (error) throw error;

      const list = (data || [])
        .map((item) => {
          const home = Array.isArray(item.households)
            ? item.households[0]
            : item.households;

          return home ? { ...home, role: item.role } : null;
        })
        .filter(Boolean);

      setHouseholds(list);

      setActiveHousehold(
        (current) =>
          list.find((item) => item.id === current?.id) || list[0] || null,
      );

      return list;
    } catch (error) {
      setHouseholdMessage(error.message);
      return [];
    } finally {
      setHouseholdLoading(false);
    }
  };
  useEffect(() => {
    if (session?.user?.id) {
      loadHouseholds(session.user.id);
    } else {
      setHouseholds([]);
      setActiveHousehold(null);
      setHouseholdLoading(false);
    }
  }, [session]);
  useEffect(() => {
    let cancelled = false;

    const loadHouseholdData = async () => {
      if (!session?.user?.id || !activeHousehold?.id) return;

      setDataLoading(true);
      setDataMessage("");

      try {
        const householdId = activeHousehold.id;

        const fetchRemoteData = async () => {
          const [mealsResult, foodsResult, shoppingResult, recipesResult] =
            await Promise.all([
              supabase
                .from("meal_entries")
                .select("meal_date, meal_type, food_name, food_name_2")
                .eq("household_id", householdId)
                .order("meal_date", { ascending: true }),

              supabase
                .from("foods")
                .select("id, name")
                .eq("household_id", householdId)
                .order("created_at", { ascending: true }),

              supabase
                .from("shopping_items")
                .select("id, name, purchased")
                .eq("household_id", householdId)
                .order("created_at", { ascending: true }),

              supabase
                .from("recipes")
                .select(
                  "id, household_id, food_id, name, image_url, ingredients, steps, cook_time, servings, created_at, updated_at",
                )
                .eq("household_id", householdId)
                .order("created_at", { ascending: false }),
            ]);

          if (mealsResult.error) throw mealsResult.error;
          if (foodsResult.error) throw foodsResult.error;
          if (shoppingResult.error) throw shoppingResult.error;
          if (recipesResult.error) throw recipesResult.error;

          return {
            meals: mealsResult.data || [],
            foods: foodsResult.data || [],
            shopping: shoppingResult.data || [],
            recipes: recipesResult.data || [],
          };
        };

        let remoteData = await fetchRemoteData();

        const migrationKey = "yamipick-cloud-migration-v1";
        const migrationDone = Boolean(localStorage.getItem(migrationKey));

        const readLocal = (key, fallback) => {
          try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
          } catch {
            return fallback;
          }
        };

        if (!migrationDone) {
          const localSnapshot = {
            meals: readLocal("yamipick-meals", {}),
            foods: readLocal("yamipick-foods", []),
            shopping: readLocal("yamipick-shopping", []),
            recipes: readLocal("yamipick-recipes", []),
          };

          const hasLocalData =
            Object.keys(localSnapshot.meals || {}).length > 0 ||
            (Array.isArray(localSnapshot.foods) &&
              localSnapshot.foods.length > 0) ||
            (Array.isArray(localSnapshot.shopping) &&
              localSnapshot.shopping.length > 0);

          const cloudIsEmpty =
            remoteData.meals.length === 0 &&
            remoteData.foods.length === 0 &&
            remoteData.shopping.length === 0;

          if (cloudIsEmpty) {
            const mealRows = Object.entries(localSnapshot.meals || {}).flatMap(
              ([key, value]) => {
                const match = key.match(/^(\d{4}-\d{2}-\d{2})-(lunch|dinner)$/);

                if (!match) return [];

                const foods = Array.isArray(value)
                  ? value
                  : typeof value === "string"
                    ? [value]
                    : [];

                const validFoods = foods.filter(
                  (food) => typeof food === "string" && food.trim(),
                );

                if (!validFoods.length) return [];

                return [
                  {
                    household_id: householdId,
                    meal_date: match[1],
                    meal_type: match[2],
                    food_name: validFoods[0].trim(),
                    food_name_2: validFoods[1]?.trim() || null,
                  },
                ];
              },
            );

            if (mealRows.length > 0) {
              const { error } = await supabase
                .from("meal_entries")
                .upsert(mealRows, {
                  onConflict: "household_id,meal_date,meal_type",
                });

              if (error) throw error;
            }

            const { data: existingFoods, error: existingFoodsError } =
              await supabase
                .from("foods")
                .select("name")
                .eq("household_id", householdId);

            if (existingFoodsError) throw existingFoodsError;

            const existingFoodNames = new Set(
              (existingFoods || []).map((item) => item.name.toLowerCase()),
            );

            const uniqueLocalFoods = [
              ...new Map(
                (Array.isArray(localSnapshot.foods) ? localSnapshot.foods : [])
                  .filter((name) => typeof name === "string" && name.trim())
                  .map((name) => [name.trim().toLowerCase(), name.trim()]),
              ).values(),
            ];

            const foodRows = uniqueLocalFoods
              .filter((name) => !existingFoodNames.has(name.toLowerCase()))
              .map((name) => ({
                household_id: householdId,
                name,
              }));

            if (foodRows.length > 0) {
              const { error } = await supabase.from("foods").insert(foodRows);

              if (error) throw error;
            }

            const { data: existingShopping, error: existingShoppingError } =
              await supabase
                .from("shopping_items")
                .select("name, purchased")
                .eq("household_id", householdId);

            if (existingShoppingError) throw existingShoppingError;

            const shoppingCounts = new Map();

            (existingShopping || []).forEach((item) => {
              const key = `${item.name.toLowerCase()}-${Boolean(item.purchased)}`;
              shoppingCounts.set(key, (shoppingCounts.get(key) || 0) + 1);
            });

            const shoppingRows = [];

            (Array.isArray(localSnapshot.shopping)
              ? localSnapshot.shopping
              : []
            ).forEach((item) => {
              if (!item || typeof item.name !== "string" || !item.name.trim()) {
                return;
              }

              const name = item.name.trim();
              const purchased = Boolean(item.purchased);
              const key = `${name.toLowerCase()}-${purchased}`;
              const count = shoppingCounts.get(key) || 0;

              if (count > 0) {
                shoppingCounts.set(key, count - 1);
              } else {
                shoppingRows.push({
                  household_id: householdId,
                  name,
                  purchased,
                });
              }
            });

            if (shoppingRows.length > 0) {
              const { error } = await supabase
                .from("shopping_items")
                .insert(shoppingRows);

              if (error) throw error;
            }

            localStorage.setItem(migrationKey, "done");
            remoteData = await fetchRemoteData();
          } else {
            if (hasLocalData) {
              localStorage.setItem(
                "yamipick-local-backup-before-cloud",
                JSON.stringify(localSnapshot),
              );

              setDataMessage(
                "اطلاعات آنلاین از قبل وجود داشت؛ نسخه قبلی اطلاعات این مرورگر جداگانه نگه‌داری شد.",
              );
            }

            localStorage.setItem(migrationKey, "skipped-cloud-not-empty");
          }
        }

        if (cancelled) return;

        setMeals(
          Object.fromEntries(
            remoteData.meals.map((item) => [
              `${item.meal_date}-${item.meal_type}`,
              [item.food_name, item.food_name_2].filter(Boolean),
            ]),
          ),
        );

        setFoods(remoteData.foods.map((item) => item.name));
        setFoodRecords(remoteData.foods || []);

        setShoppingList(
          remoteData.shopping.map((item) => ({
            id: item.id,
            name: item.name,
            purchased: item.purchased,
            price: 0,
          })),
        );
        setRecipes(remoteData.recipes);
      } catch (error) {
        if (!cancelled) {
          setDataMessage(error.message || "دریافت اطلاعات با مشکل مواجه شد.");
        }
      } finally {
        if (!cancelled) {
          setDataLoading(false);
        }
      }
    };

    loadHouseholdData();

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, activeHousehold?.id]);
  useEffect(() => {
    if (!session?.user?.id || !activeHousehold?.id) return;

    let cancelled = false;
    const householdId = activeHousehold.id;

    const refreshHouseholdData = async () => {
      try {
        const [mealsResult, foodsResult, shoppingResult, recipesResult] =
          await Promise.all([
            supabase
              .from("meal_entries")
              .select("meal_date, meal_type, food_name, food_name_2")
              .eq("household_id", householdId),

            supabase
              .from("foods")
              .select("id, name")
              .eq("household_id", householdId),

            supabase
              .from("shopping_items")
              .select("id, name, purchased")
              .eq("household_id", householdId),
            supabase
              .from("recipes")
              .select(
                "id, household_id, food_id, name, image_url, ingredients, steps, cook_time, servings, created_at, updated_at",
              )
              .eq("household_id", householdId),
          ]);

        if (mealsResult.error) throw mealsResult.error;
        if (foodsResult.error) throw foodsResult.error;
        if (shoppingResult.error) throw shoppingResult.error;
        if (recipesResult.error) throw recipesResult.error;

        if (cancelled) return;

        setMeals(
          Object.fromEntries(
            mealsResult.data.map((item) => [
              `${item.meal_date}-${item.meal_type}`,
              [item.food_name, item.food_name_2].filter(Boolean),
            ]),
          ),
        );

        setFoods(foodsResult.data.map((item) => item.name));
        setFoodRecords(foodsResult.data || []);
        setRecipes(recipesResult.data || []);

        setShoppingList(
          shoppingResult.data.map((item) => ({
            id: item.id,
            name: item.name,
            purchased: item.purchased,
            price: 0,
          })),
        );
      } catch (error) {
        if (!cancelled) {
          console.error("Realtime sync error:", error);
        }
      }
    };

    const channel = supabase
      .channel(`household-${householdId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "meal_entries",
          filter: `household_id=eq.${householdId}`,
        },
        refreshHouseholdData,
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "foods",
          filter: `household_id=eq.${householdId}`,
        },
        refreshHouseholdData,
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "shopping_items",
          filter: `household_id=eq.${householdId}`,
        },
        refreshHouseholdData,
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "recipes",
          filter: `household_id=eq.${householdId}`,
        },
        refreshHouseholdData,
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [session?.user?.id, activeHousehold?.id]);
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setAuthLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
    localStorage.setItem("yamipick-meals", JSON.stringify(meals));
  }, [meals]);
  useEffect(() => {
    localStorage.setItem("yamipick-foods", JSON.stringify(foods));
  }, [foods]);
  useEffect(() => {
    localStorage.setItem("yamipick-shopping", JSON.stringify(shoppingList));
  }, [shoppingList]);
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthMessage("");

    const email = authEmail.trim();

    if (!email || !authPassword) {
      setAuthMessage("ایمیل و رمز عبور رو وارد کن.");
      return;
    }

    if (authMode === "signup" && authPassword.length < 6) {
      setAuthMessage("رمز عبور باید حداقل ۶ کاراکتر باشه.");
      return;
    }

    setAuthBusy(true);

    try {
      if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: authPassword,
          options: {
            emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
          },
        });

        if (error) throw error;

        if (data.session) {
          setAuthMessage("ثبت‌نام موفق بود!");
        } else {
          setAuthMessage("حساب ساخته شد. برای فعال‌سازی، ایمیلت رو بررسی کن.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: authPassword,
        });

        if (error) throw error;
      }
    } catch (error) {
      if (error.message.includes("Invalid login credentials")) {
        setAuthMessage("ایمیل یا رمز عبور اشتباهه.");
      } else {
        setAuthMessage(error.message || "خطایی رخ داد.");
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setAuthMessage("خروج انجام نشد. دوباره تلاش کن.");
    }
  };
  const createHousehold = async () => {
    const name = householdName.trim();

    if (!name) {
      setHouseholdMessage("اسم فضا رو وارد کن.");
      return;
    }

    setHouseholdBusy(true);
    setHouseholdMessage("");

    try {
      const { data, error } = await supabase.rpc("create_household", {
        _name: name,
      });

      if (error) throw error;

      const created = Array.isArray(data) ? data[0] : data;

      const newHousehold = {
        id: created.household_id,
        name,
        invite_code: created.invite_code,
        role: "owner",
      };

      setHouseholds((prev) => [
        newHousehold,
        ...prev.filter((item) => item.id !== newHousehold.id),
      ]);

      setActiveHousehold(newHousehold);
      setHouseholdName("");
      setHouseholdMessage("فضای جدید با موفقیت ساخته شد!");
    } catch (error) {
      setHouseholdMessage(error.message);
    } finally {
      setHouseholdBusy(false);
    }
  };

  const joinHousehold = async () => {
    if (!inviteCodeInput.trim()) {
      setHouseholdMessage("کد دعوت رو وارد کن.");
      return;
    }

    setHouseholdBusy(true);
    setHouseholdMessage("");

    try {
      const { data, error } = await supabase.rpc("join_household", {
        _invite_code: inviteCodeInput.trim(),
      });

      if (error) throw error;

      const list = await loadHouseholds(session.user.id);

      const joined = list.find((item) => item.id === data);

      if (joined) {
        setActiveHousehold(joined);
      }

      setInviteCodeInput("");
      setHouseholdMessage("با موفقیت عضو فضای مشترک شدی!");
    } catch (error) {
      setHouseholdMessage(error.message);
    } finally {
      setHouseholdBusy(false);
    }
  };
  const addFood = async () => {
    const name = newFood.trim();

    if (!name || !activeHousehold?.id) return;

    if (foods.some((food) => food.toLowerCase() === name.toLowerCase())) {
      alert("این غذا قبلاً توی بانک غذا ثبت شده!");
      return;
    }

    setDataLoading(true);
    setDataMessage("");

    const { data, error } = await supabase
      .from("foods")
      .insert({
        household_id: activeHousehold.id,
        name,
      })
      .select("id, name")
      .single();

    setDataLoading(false);

    if (error) {
      setDataMessage("ثبت غذا انجام نشد: " + error.message);
      return;
    }

    setFoods((prev) => [...prev, data.name]);
    setNewFood("");
  };

  const saveRecipe = async () => {
    const name = recipeName.trim();

    if (!name) {
      alert("نام غذا رو وارد کن.");
      return;
    }

    if (!activeHousehold?.id) {
      alert("فضای فعالی انتخاب نشده.");
      return;
    }

    const ingredients = recipeIngredients
      .map((item) => item.trim())
      .filter(Boolean);
    const steps = recipeSteps.map((item) => item.trim()).filter(Boolean);

    if (!ingredients.length || !steps.length) {
      alert("حداقل یک ماده اولیه و یک مرحله پخت وارد کن.");
      return;
    }

    const recipeData = {
      household_id: activeHousehold.id,
      created_by: session.user.id,
      name,
      title: name,
      ingredients,
      steps,

      cook_time: recipeCookTime ? Number(recipeCookTime) : null,
      servings: Number(recipeServings) || 2,
      food_id: recipeFoodId || null,
      updated_at: new Date().toISOString(),
    };

    setDataLoading(true);
    setDataMessage("");

    try {
      let result;

      if (editingRecipeId) {
        result = await supabase
          .from("recipes")
          .update(recipeData)
          .eq("id", editingRecipeId)
          .eq("household_id", activeHousehold.id)
          .select()
          .single();
      } else {
        result = await supabase
          .from("recipes")
          .insert(recipeData)
          .select()
          .single();
      }

      if (result.error) throw result.error;

      if (editingRecipeId) {
        setRecipes((prev) =>
          prev.map((item) =>
            item.id === editingRecipeId ? result.data : item,
          ),
        );
      } else {
        setRecipes((prev) => [result.data, ...prev]);
      }

      setRecipeModal(false);
      setEditingRecipeId(null);
      setRecipeName("");
      setRecipeIngredients([""]);
      setRecipeSteps([""]);

      setRecipeCookTime("");
      setRecipeServings("2");
      setRecipeFoodId("");
    } catch (error) {
      console.error("Save recipe error:", error);
      setDataMessage("ذخیره دستور پخت انجام نشد: " + error.message);
      alert("خطا در ثبت دستور پخت: " + error.message);
    } finally {
      setDataLoading(false);
    }
  };
  const deleteRecipe = async (recipeId) => {
    if (!window.confirm("از حذف این دستور پخت مطمئنی؟")) return;

    const { error } = await supabase
      .from("recipes")
      .delete()
      .eq("id", recipeId)
      .eq("household_id", activeHousehold.id);

    if (error) {
      setDataMessage("حذف دستور پخت انجام نشد: " + error.message);
      return;
    }

    setRecipes((prev) => prev.filter((recipe) => recipe.id !== recipeId));
  };

  const addShoppingItem = async () => {
    const name = newShoppingItem.trim();

    if (!name || !activeHousehold?.id) return;

    setDataLoading(true);
    setDataMessage("");

    const { data, error } = await supabase
      .from("shopping_items")
      .insert({
        household_id: activeHousehold.id,
        name,
        purchased: false,
      })
      .select("id, name, purchased")
      .single();

    setDataLoading(false);

    if (error) {
      setDataMessage("ثبت کالا انجام نشد: " + error.message);
      return;
    }

    setShoppingList((prev) => [
      ...prev,
      {
        id: data.id,
        name: data.name,
        purchased: data.purchased,
        price: 0,
      },
    ]);

    setNewShoppingItem("");
  };
  const togglePurchased = async (id) => {
    if (!activeHousehold?.id) return;

    const item = shoppingList.find((item) => item.id === id);
    if (!item) return;

    const newPurchased = !item.purchased;

    setDataLoading(true);
    setDataMessage("");

    const { error } = await supabase
      .from("shopping_items")
      .update({ purchased: newPurchased })
      .eq("id", id)
      .eq("household_id", activeHousehold.id);

    setDataLoading(false);

    if (error) {
      setDataMessage("تغییر وضعیت خرید انجام نشد: " + error.message);
      return;
    }

    setShoppingList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, purchased: newPurchased } : item,
      ),
    );
  };
  const deleteShoppingItem = async (id) => {
    if (!activeHousehold?.id) return;

    setDataLoading(true);
    setDataMessage("");

    const { error } = await supabase
      .from("shopping_items")
      .delete()
      .eq("id", id)
      .eq("household_id", activeHousehold.id);

    setDataLoading(false);

    if (error) {
      setDataMessage("حذف کالا انجام نشد: " + error.message);
      return;
    }

    setShoppingList((prev) => prev.filter((item) => item.id !== id));
  };

  const openAssignModal = (food) => {
    setSelectedFood(food);
    setModalDay(selectedDay);
    setAssignmentMeal("lunch");
    setModal("assign");
  };

  const deleteFood = async (food) => {
    if (!activeHousehold?.id) return;

    setDataLoading(true);
    setDataMessage("");

    const { error } = await supabase
      .from("foods")
      .delete()
      .eq("household_id", activeHousehold.id)
      .eq("name", food);

    setDataLoading(false);

    if (error) {
      setDataMessage("حذف غذا انجام نشد: " + error.message);
      return;
    }

    setFoods((prev) => prev.filter((item) => item !== food));
    setFoodRecords((prev) => prev.filter((item) => item.name !== food));
  };
  const openModal = (type, dayIndex = selectedDay) => {
    setModalDay(dayIndex);

    const meal = meals[`${days[dayIndex].key}-${type}`] || [];
    const mealFoods = Array.isArray(meal) ? meal : meal ? [meal] : [];

    setFoodName(mealFoods[0] || "");
    setFoodName2(mealFoods[1] || "");
    setModal(type);
  };

  const saveMeal = async () => {
    if (!activeHousehold?.id) return;

    let key;
    let mealFoods = [];

    if (modal === "assign") {
      if (!selectedFood) return;

      key = `${days[modalDay].key}-${assignmentMeal}`;

      const existingMeal = meals[key] || [];
      mealFoods = Array.isArray(existingMeal)
        ? [...existingMeal]
        : existingMeal
          ? [existingMeal]
          : [];

      if (mealFoods.includes(selectedFood)) {
        setModal(null);
        setSelectedFood("");
        return;
      }

      if (mealFoods.length >= 2) {
        setDataMessage("این وعده از قبل دو غذا دارد.");
        return;
      }

      mealFoods.push(selectedFood);
    } else {
      key = `${days[modalDay].key}-${modal}`;

      mealFoods = [foodName.trim(), foodName2.trim()].filter(Boolean);

      if (!mealFoods.length) return;
    }

    const [mealDate, mealType] = [key.slice(0, 10), key.slice(11)];

    setDataLoading(true);
    setDataMessage("");

    const { error } = await supabase.from("meal_entries").upsert(
      {
        household_id: activeHousehold.id,
        meal_date: mealDate,
        meal_type: mealType,
        food_name: mealFoods[0] || null,
        food_name_2: mealFoods[1] || null,
      },
      {
        onConflict: "household_id,meal_date,meal_type",
      },
    );

    if (error) {
      setDataLoading(false);
      setDataMessage("ذخیره غذا انجام نشد: " + error.message);
      return;
    }

    // افزودن غذاها به بانک غذا، در صورت فعال بودن چک‌باکس
    if (modal !== "assign" && addToFoodBank) {
      for (const food of mealFoods) {
        const foodAlreadyExists = foods.some(
          (item) => item.toLowerCase() === food.toLowerCase(),
        );

        if (!foodAlreadyExists) {
          const { data, error: foodError } = await supabase
            .from("foods")
            .insert({
              household_id: activeHousehold.id,
              name: food,
            })
            .select("id, name")
            .single();

          if (foodError) {
            setDataMessage(
              "وعده ذخیره شد، اما افزودن غذا به بانک انجام نشد: " +
                foodError.message,
            );
          } else {
            setFoods((prev) => [...prev, data.name]);
            setFoodRecords((prev) => [...prev, data]);
          }
        }
      }
    }

    setDataLoading(false);

    setMeals((prev) => ({
      ...prev,
      [key]: mealFoods,
    }));

    setModal(null);
    setSelectedFood("");
    setFoodName("");
    setFoodName2("");
    setAddToFoodBank(true);
  };

  const deleteMeal = async (type, dayIndex = selectedDay) => {
    if (!activeHousehold?.id) return;

    const key = `${days[dayIndex].key}-${type}`;
    const mealDate = key.slice(0, 10);

    setDataLoading(true);
    setDataMessage("");

    const { error } = await supabase
      .from("meal_entries")
      .delete()
      .eq("household_id", activeHousehold.id)
      .eq("meal_date", mealDate)
      .eq("meal_type", type);

    setDataLoading(false);

    if (error) {
      setDataMessage("حذف غذا انجام نشد: " + error.message);
      return;
    }

    setMeals((prev) => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });

    setModal(null);
  };
  const filteredFoods = foods.filter((food) =>
    food.toLowerCase().includes(searchFood.toLowerCase()),
  );
  const getPersianMonthStartDate = (date = new Date()) => {
    const start = new Date(date);
    start.setHours(12, 0, 0, 0);

    const persianDayFormatter = new Intl.DateTimeFormat("en-US-u-ca-persian", {
      day: "numeric",
    });

    while (Number(persianDayFormatter.format(start)) !== 1) {
      start.setDate(start.getDate() - 1);
    }

    return start;
  };

  const statsStartDate =
    statsPeriod === "week"
      ? days[0].key
      : getDateKey(getPersianMonthStartDate());

  const statsEndDate =
    statsPeriod === "week" ? days[6].key : getDateKey(new Date());

  const statsMealEntries = Object.entries(meals)
    .filter(([key]) => {
      const match = key.match(/^(\d{4}-\d{2}-\d{2})-(lunch|dinner)$/);
      return match && match[1] >= statsStartDate && match[1] <= statsEndDate;
    })
    .flatMap(([, meal]) => {
      return Array.isArray(meal) ? meal : meal ? [meal] : [];
    });

  const frequentFoods = Object.entries(
    statsMealEntries.reduce((counts, food) => {
      counts[food] = (counts[food] || 0) + 1;
      return counts;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const unusedFoods = foods.filter(
    (food) =>
      !statsMealEntries.some(
        (usedFood) =>
          usedFood.trim().toLowerCase() === food.trim().toLowerCase(),
      ),
  );
  {
    /* ===== MEAL CARD COMPONENT ===== */
  }
  const renderMeal = (type, title, icon, className) => {
    const meal = meals[`${days[selectedDay].key}-${type}`] || [];
    const mealFoods = Array.isArray(meal) ? meal : meal ? [meal] : [];
    return (
      <div className={`meal-card ${className}`}>
        <div className="meal-info">
          <div className="meal-heading">
            <span className="meal-icon">{icon}</span>
            <span className="meal-label">{title}</span>
          </div>

          <div className="meal-food-list">
            {mealFoods.length > 0 ? (
              mealFoods.map((food, index) => <div key={index}>{food}</div>)
            ) : (
              <h3>هنوز غذایی انتخاب نکردی</h3>
            )}
          </div>
        </div>

        <div className="meal-actions">
          <button className="add-button" onClick={() => openModal(type)}>
            {mealFoods.length > 0 ? "ویرایش وعده" : "＋ افزودن غذا"}
          </button>

          {mealFoods.length > 0 && (
            <button className="delete-button" onClick={() => deleteMeal(type)}>
              حذف
            </button>
          )}
        </div>
      </div>
    );
  };
  if (authLoading) {
    return (
      <div className="auth-screen" dir="rtl">
        در حال بررسی حساب کاربری...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="auth-screen" dir="rtl">
        <form className="auth-card" onSubmit={handleAuthSubmit}>
          <div className="auth-logo">🍽️</div>

          <h1>یامی‌پیک</h1>

          <p>
            {authMode === "login"
              ? "به یامی‌پیک خوش اومدی! وارد حساب خودت شو."
              : "اولین قدم برای برنامه‌ریزی خوشمزه‌تر!"}
          </p>

          <label>
            ایمیل
            <input
              type="email"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="example@email.com"
              required
            />
          </label>

          <label>
            رمز عبور
            <input
              type="password"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder="حداقل ۶ کاراکتر"
              required
            />
          </label>

          {authMessage && <p className="auth-message">{authMessage}</p>}

          <button className="auth-submit" type="submit" disabled={authBusy}>
            {authBusy
              ? "لطفاً صبر کن..."
              : authMode === "login"
                ? "ورود به حساب"
                : "ساخت حساب"}
          </button>

          <button
            className="auth-switch"
            type="button"
            onClick={() => {
              setAuthMode(authMode === "login" ? "signup" : "login");
              setAuthMessage("");
            }}
          >
            {authMode === "login"
              ? "حساب نداری؟ ثبت‌نام کن"
              : "قبلاً ثبت‌نام کردی؟ وارد شو"}
          </button>
        </form>
      </div>
    );
  }
  if (householdLoading) {
    return (
      <div className="auth-screen" dir="rtl">
        در حال بارگذاری اطلاعات...
      </div>
    );
  }
  if (showAccount) {
    return (
      <div className="app" dir="rtl">
        <header className="topbar">
          <div className="brand">
            <img
              src={`${import.meta.env.BASE_URL}YamiPick-logo.png`}
              alt="یامی‌پیک"
              className="brand-logo"
            />
          </div>

          <button
            className="account-back"
            onClick={() => setShowAccount(false)}
          >
            بازگشت
          </button>
        </header>

        <main className="main-content account-page">
          <section className="account-panel">
            <div className="account-profile">
              <div className="account-avatar">
                {session.user.email.charAt(0).toUpperCase()}
              </div>

              <div className="account-details">
                <h2>حساب کاربری من</h2>
                <p>{session.user.email}</p>
              </div>
            </div>

            <button className="logout-button" onClick={handleSignOut}>
              <span>⇥</span>
              خروج از حساب
            </button>
          </section>

          <section className="account-panel">
            <h2>فضاهای من 🏡</h2>

            {householdLoading ? (
              <p>در حال بارگذاری فضاها...</p>
            ) : households.length === 0 ? (
              <p>هنوز عضو هیچ فضای مشترکی نیستی.</p>
            ) : (
              <div className="account-household-list">
                {households.map((home) => (
                  <div
                    className={`account-household ${
                      activeHousehold?.id === home.id ? "active-household" : ""
                    }`}
                    key={home.id}
                  >
                    <div>
                      <strong>{home.name}</strong>
                      <small>
                        {home.role === "owner" ? "سازنده فضا" : "عضو فضا"}
                      </small>
                    </div>

                    <button
                      onClick={() => {
                        setActiveHousehold(home);
                        setShowAccount(false);
                      }}
                    >
                      انتخاب فضا
                    </button>

                    {home.role === "owner" && (
                      <div className="invite-code">
                        <div className="invite-code-details">
                          <span className="invite-code-label">
                            کد دعوت فضای شما
                          </span>

                          <code className="invite-code-value" dir="ltr">
                            {home.invite_code}
                          </code>
                        </div>

                        <button
                          className={`invite-copy-button ${
                            copiedInviteCode === home.id ? "copied" : ""
                          }`}
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(
                                home.invite_code,
                              );
                              setCopiedInviteCode(home.id);
                            } catch {
                              setHouseholdMessage(
                                "کپی خودکار انجام نشد؛ کد رو دستی کپی کن.",
                              );
                            }
                          }}
                        >
                          {copiedInviteCode === home.id ? "کپی شد ✓" : "کپی کد"}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="account-panel">
            <h2>＋ ساخت فضای جدید</h2>

            <input
              value={householdName}
              onChange={(e) => setHouseholdName(e.target.value)}
              placeholder="مثلاً خونه ما"
              style={{ textAlign: "center" }}
            />

            <button
              className="account-action"
              onClick={createHousehold}
              disabled={householdBusy}
            >
              {householdBusy ? "در حال ساخت..." : "ساخت فضای جدید"}
            </button>
          </section>

          <section className="account-panel">
            <h2>عضویت در فضای موجود</h2>

            <input
              value={inviteCodeInput}
              onChange={(e) => setInviteCodeInput(e.target.value)}
              placeholder="کد دعوت رو وارد کن"
              style={{ textAlign: "center" }}
            />

            <button
              className="account-action"
              onClick={joinHousehold}
              disabled={householdBusy}
            >
              {householdBusy ? "در حال انجام..." : "عضویت"}
            </button>
          </section>

          {householdMessage && (
            <p className="household-message">{householdMessage}</p>
          )}
        </main>
      </div>
    );
  }
  if (households.length === 0) {
    return (
      <div className="app" dir="rtl">
        <header className="topbar">
          <div className="brand">
            <img
              src="/yamipick/YamiPick-logo.png"
              alt="یامی‌پیک"
              className="brand-logo"
            />
          </div>

          <div className="topbar-actions">
            <button
              className="profile"
              onClick={() => setShowAccount(true)}
              title="حساب کاربری"
            >
              <span>
                {(
                  session.user.user_metadata?.full_name ||
                  session.user.user_metadata?.name ||
                  session.user.email
                )
                  ?.charAt(0)
                  .toUpperCase()}
              </span>
            </button>

            <button className="logout-button" onClick={handleSignOut}>
              خروج
            </button>
          </div>
        </header>

        <main className="main-content onboarding-page">
          <section className="onboarding-card">
            <div className="welcome-emoji">🏡</div>

            <h1>به یامی‌پیک خوش اومدی!</h1>

            <p>برای شروع، فضای خودت رو بساز یا به یک فضای موجود ملحق شو.</p>

            <div className="onboarding-section">
              <h2>＋ ساخت فضای جدید</h2>

              <input
                value={householdName}
                onChange={(e) => setHouseholdName(e.target.value)}
                placeholder="برنامه غذایی من"
              />

              <button
                className="account-action"
                onClick={createHousehold}
                disabled={householdBusy}
              >
                {householdBusy ? "در حال ساخت..." : "ساخت فضای جدید"}
              </button>
            </div>

            <div className="onboarding-section">
              <h2>عضویت در فضای موجود</h2>

              <input
                value={inviteCodeInput}
                onChange={(e) => setInviteCodeInput(e.target.value)}
                placeholder="کد دعوت رو وارد کن"
              />

              <button
                className="account-action"
                onClick={joinHousehold}
                disabled={householdBusy}
              >
                {householdBusy ? "در حال انجام..." : "عضویت"}
              </button>
            </div>

            {householdMessage && (
              <p className="household-message">{householdMessage}</p>
            )}
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="app" dir="rtl">
      <header className="topbar">
        <div className="brand">
          <img
            src="/yamipick/YamiPick-logo.png"
            alt="یامی‌پیک"
            className="brand-logo"
          />
        </div>
        <button
          className="profile"
          onClick={() => setShowAccount(true)}
          title="حساب کاربری"
        >
          <span>
            {(
              session.user.user_metadata?.full_name ||
              session.user.user_metadata?.name ||
              session.user.email
            )
              ?.charAt(0)
              .toUpperCase()}
          </span>
        </button>
      </header>

      <main className="main-content">
        {activeTab === "home" && (
          <section className="welcome">
            <div>
              <p className="eyebrow">خوش اومدی به یامی‌پیک!</p>
              <h1>امروز چی بخوریم؟ 😋</h1>
              <p className="subtitle">برای خوشمزه‌تر شدن روزت برنامه بچین.</p>
            </div>
            <div className="welcome-pizza">
              <img
                src={`${import.meta.env.BASE_URL}yamipick-pot.webp`}
                alt="یامی‌پیک"
              />
            </div>
          </section>
        )}
        {activeTab === "home" && (
          <section className="home-week-section">
            <div className="home-week-header">
              <p className="home-week-title">{weekTitle}</p>

              <div className="week-navigation">
                <button
                  onClick={() =>
                    setSelectedWeekStart((prev) => {
                      const next = new Date(prev);
                      next.setDate(next.getDate() - 7);
                      return next;
                    })
                  }
                >
                  هفته قبل
                </button>

                <button
                  onClick={() =>
                    setSelectedWeekStart((prev) => {
                      const next = new Date(prev);
                      next.setDate(next.getDate() + 7);
                      return next;
                    })
                  }
                >
                  هفته بعد
                </button>
              </div>
            </div>

            <div className="week-days">
              {days.map((day, index) => (
                <button
                  key={day.name}
                  className={`day ${selectedDay === index ? "active" : ""}`}
                  onClick={() => setSelectedDay(index)}
                >
                  <span className="day-name">{day.name}</span>
                  <span className="day-date">{day.dayNumber}</span>
                </button>
              ))}
            </div>
          </section>
        )}
        {activeTab === "home" && (
          <section className="daily-meals">
            <h3>
              برنامه {days[selectedDay].name} {days[selectedDay].date}
            </h3>

            {renderMeal("lunch", "ناهار", "☀️", "lunch-card")}
            {renderMeal("dinner", "شام", "🌙", "dinner-card")}
          </section>
        )}
        {/* ===== WEEKLY MEAL PLAN ===== */}
        {activeTab === "weekly" && (
          <section className="week-section">
            <div className="section-heading">
              <div>
                <h2>{activeHousehold?.name || "برنامه غذایی من"}</h2>
                <select
                  className="month-select"
                  value={
                    selectedMonth ||
                    monthOptions.find((month) => {
                      const parts = new Intl.DateTimeFormat(
                        "fa-IR-u-ca-persian",
                        {
                          month: "long",
                          year: "numeric",
                        },
                      ).formatToParts(selectedWeekStart);

                      return (
                        month.value ===
                        `${parts.find((p) => p.type === "year").value}-${parts.find((p) => p.type === "month").value}`
                      );
                    })?.value ||
                    ""
                  }
                  onChange={(e) => {
                    const selected = monthOptions.find(
                      (month) => month.value === e.target.value,
                    );

                    if (selected) {
                      const firstDay = new Date(selected.date);
                      const daysSinceSaturday = (firstDay.getDay() + 1) % 7;
                      firstDay.setDate(firstDay.getDate() - daysSinceSaturday);
                      firstDay.setHours(0, 0, 0, 0);

                      setSelectedWeekStart(firstDay);
                      setSelectedMonth(selected.value);
                    }
                  }}
                >
                  {monthOptions.map((month) => (
                    <option key={month.value} value={month.value}>
                      {month.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="week-navigation">
                <button
                  onClick={() =>
                    setSelectedWeekStart((prev) => {
                      const next = new Date(prev);
                      next.setDate(next.getDate() - 7);
                      return next;
                    })
                  }
                >
                  هفته قبل
                </button>

                <button
                  onClick={() =>
                    setSelectedWeekStart((prev) => {
                      const next = new Date(prev);
                      next.setDate(next.getDate() + 7);
                      return next;
                    })
                  }
                >
                  هفته بعد
                </button>
              </div>
            </div>

            {/* ===== WEEKLY DAY AND MEAL LAYOUT ===== */}
          </section>
        )}

        {activeTab === "weekly" && (
          <section className="weekly-overview">
            <div className="weekly-heading">
              <h2>📅 برنامه غذایی هفته</h2>
            </div>

            <div className="weekly-grid">
              {days.map((day, index) => (
                <div className="weekly-day-card" key={day.name}>
                  <div className="weekly-day-heading">
                    <strong>{day.name}</strong>
                    <span>{day.date}</span>
                  </div>

                  <div className="weekly-meals">
                    <button
                      className="weekly-meal-button lunch-meal"
                      onClick={() => openModal("lunch", index)}
                    >
                      <span>☀️</span>
                      <span>
                        {(() => {
                          const meal = meals[`${day.key}-lunch`] || [];
                          const mealFoods = Array.isArray(meal) ? meal : [meal];
                          return mealFoods.length
                            ? mealFoods.join(" + ")
                            : "افزودن ناهار";
                        })()}
                      </span>
                    </button>

                    <button
                      className="weekly-meal-button dinner-meal"
                      onClick={() => openModal("dinner", index)}
                    >
                      <span>🌙</span>
                      <span>
                        {(() => {
                          const meal = meals[`${day.key}-dinner`] || [];
                          const mealFoods = Array.isArray(meal) ? meal : [meal];
                          return mealFoods.length
                            ? mealFoods.join(" + ")
                            : "افزودن شام";
                        })()}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        {activeTab === "foods" && (
          <section className="food-bank">
            <div className="food-bank-heading">
              <div>
                <h2>🍲 بانک غذاهای من</h2>
                <p>غذاهای خوشمزه‌ات رو اینجا نگه دار.</p>
              </div>
              <span className="food-count">{foods.length} غذا</span>
            </div>

            <div className="food-input-row">
              <input
                type="text"
                value={newFood}
                onChange={(e) => setNewFood(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addFood()}
              />
              {foodName.trim() && suggestions.length > 0 && (
                <div className="food-suggestions">
                  {suggestions.map((food, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setFoodName(food)}
                    >
                      {food}
                    </button>
                  ))}
                </div>
              )}
              <button onClick={addFood}>＋ ثبت غذا</button>
            </div>

            <input
              className="food-search"
              type="text"
              value={searchFood}
              onChange={(e) => setSearchFood(e.target.value)}
              placeholder="🔍 جست‌وجوی غذا..."
            />

            {foods.length === 0 ? (
              <div className="empty-foods">
                <span>🥗</span>
                <p>هنوز غذایی ثبت نکردی. اولین غذای خوشمزه‌ات رو اضافه کن!</p>
              </div>
            ) : filteredFoods.length === 0 ? (
              <p className="no-food-result">غذایی با این نام پیدا نشد.</p>
            ) : (
              <div className="food-list">
                {filteredFoods.map((food, index) => (
                  <div className="food-item" key={food}>
                    <div className="food-name">
                      <span>🍽️</span>
                      <strong>{food}</strong>
                    </div>

                    <div className="food-item-actions">
                      <button
                        className="assign-food-button"
                        onClick={() => openAssignModal(food)}
                      >
                        ＋ افزودن به برنامه
                      </button>

                      <button
                        className="remove-food"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteFood(food);
                        }}
                        title="حذف دستور پخت"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "recipes" && (
          <section className="food-bank">
            <div className="food-bank-heading">
              <div>
                <h2>👩🏻‍🍳 دستور پخت‌های من</h2>
                <p>دستور غذاهای موردعلاقه‌ات رو اینجا نگه دار.</p>
              </div>
              <span className="food-count">{recipes.length} دستور</span>
            </div>

            <div className="food-input-row">
              <input
                type="text"
                value={searchRecipe}
                onChange={(e) => setSearchRecipe(e.target.value)}
                placeholder="جست‌وجوی دستور پخت..."
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingRecipeId(null);
                  setRecipeName("");
                  setRecipeIngredients([""]);
                  setRecipeSteps([""]);

                  setRecipeCookTime("");
                  setRecipeServings("2");
                  setRecipeFoodId("");
                  setRecipeModal(true);
                }}
              >
                ＋ ثبت دستور جدید
              </button>
            </div>

            {recipes.filter((recipe) =>
              (recipe.name || recipe.title || "")
                .toLowerCase()
                .startsWith(foodName.trim().toLowerCase()),
            ).length === 0 ? (
              <div className="empty-foods">
                <span>🥘</span>
                <p>
                  {recipes.length === 0
                    ? "هنوز دستوری ثبت نکردی. اولین دستور غذات رو اضافه کن!"
                    : "دستوری با این نام پیدا نشد."}
                </p>
              </div>
            ) : (
              <div className="food-list">
                {recipes
                  .filter((recipe) =>
                    (recipe.name || recipe.title || "")
                      .toLowerCase()
                      .includes(searchRecipe.trim().toLowerCase()),
                  )
                  .map((recipe) => (
                    <div
                      className="food-item recipe-card"
                      key={recipe.id}
                      onClick={() =>
                        setSelectedRecipe(
                          selectedRecipe?.id === recipe.id ? null : recipe,
                        )
                      }
                    >
                      <div className="food-name">
                        <span>🍽️</span>
                        <strong>
                          {recipe.name || recipe.title || "بدون نام"}
                        </strong>
                      </div>
                      <div className="food-item-actions">
                        <button
                          className="assign-food-button"
                          onClick={() => {
                            setEditingRecipeId(recipe.id);
                            setRecipeName(recipe.name);
                            setRecipeIngredients(
                              Array.isArray(recipe.ingredients) &&
                                recipe.ingredients.length
                                ? recipe.ingredients
                                : [""],
                            );
                            setRecipeSteps(
                              Array.isArray(recipe.steps) && recipe.steps.length
                                ? recipe.steps
                                : [""],
                            );

                            setRecipeCookTime(recipe.cook_time || "");
                            setRecipeServings(String(recipe.servings || 2));
                            setRecipeFoodId(recipe.food_id || "");
                            setRecipeModal(true);
                          }}
                        >
                          ✏️ ویرایش
                        </button>

                        <button
                          className="remove-food"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteRecipe(recipe.id);
                          }}
                          title="حذف دستور پخت"
                        >
                          🗑️
                        </button>
                      </div>
                      {selectedRecipe?.id === recipe.id && (
                        <div
                          className="recipe-details"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <p>زمان پخت: {recipe.cook_time || "—"} دقیقه</p>
                          <p>تعداد نفرات: {recipe.servings || "—"}</p>
                          <h3>مواد اولیه</h3>
                          <ul>
                            {(recipe.ingredients || []).map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>

                          <h3>مراحل پخت</h3>
                          <ol>
                            {(recipe.steps || []).map((step, index) => (
                              <li key={index}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "shopping" && (
          <section className="shopping-section">
            <div className="shopping-heading">
              <div>
                <h2>🛒 لیست خرید من</h2>
                <p>چیزهایی که باید بخریم.</p>
              </div>
              <span className="shopping-count">
                {shoppingList.filter((item) => !item.purchased).length}{" "}
                باقی‌مانده
              </span>
            </div>

            <div className="shopping-input-row">
              <input
                type="text"
                value={newShoppingItem}
                onChange={(e) => setNewShoppingItem(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addShoppingItem()}
              />
              <button onClick={addShoppingItem}>＋ افزودن</button>
            </div>

            {shoppingList.length === 0 ? (
              <div className="empty-shopping">
                <span>🛍️</span>
                <p>لیست خریدت هنوز خالیه!</p>
              </div>
            ) : (
              <div className="shopping-list">
                {shoppingList.map((item) => (
                  <div
                    className={`shopping-item ${item.purchased ? "purchased" : ""}`}
                    key={item.id}
                  >
                    <label className="shopping-item-name">
                      <input
                        type="checkbox"
                        checked={item.purchased}
                        onChange={() => togglePurchased(item.id)}
                      />
                      <span>{item.name}</span>
                    </label>

                    <button
                      className="shopping-delete"
                      onClick={() => deleteShoppingItem(item.id)}
                      title="حذف کالا"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
        {activeTab === "stats" && (
          <section className="stats-section">
            <div className="stats-heading">
              <div>
                <h2>📊 آمار برنامه غذایی</h2>
                <p>نگاهی به عادت‌های غذایی شما</p>
              </div>

              <div className="stats-period-switch">
                <button
                  type="button"
                  className={statsPeriod === "week" ? "active" : ""}
                  onClick={() => setStatsPeriod("week")}
                >
                  هفتگی
                </button>
                <button
                  type="button"
                  className={statsPeriod === "month" ? "active" : ""}
                  onClick={() => setStatsPeriod("month")}
                >
                  ماهانه
                </button>
              </div>
            </div>

            <div className="stats-panels-grid">
              <div className="stats-panel frequent-foods">
                <h3>⭐ غذاهای پرتکرار</h3>

                {frequentFoods.length === 0 ? (
                  <p>هنوز غذایی در این بازه برنامه‌ریزی نشده.</p>
                ) : (
                  <div className="frequent-food-list">
                    {frequentFoods.slice(0, 10).map(([food, count]) => (
                      <div className="frequent-food-item" key={food}>
                        <span>{food}</span>
                        <strong>{count} بار</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="stats-panel unused-foods">
                <h3>🧺 غذاهای استفاده‌نشده</h3>

                {foods.length === 0 ? (
                  <p>هنوز غذایی در بانک غذا ثبت نشده.</p>
                ) : unusedFoods.length === 0 ? (
                  <p>همه غذاهای بانک در این بازه استفاده شده‌اند! 🎉</p>
                ) : (
                  <div className="unused-food-list">
                    {unusedFoods.map((food) => (
                      <span className="unused-food-chip" key={food}>
                        {food}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="stats-panel food-bank-summary">
              <h3>📚 وضعیت بانک غذا</h3>

              <div className="food-bank-stats">
                <div className="food-bank-stat">
                  <strong>{foods.length}</strong>
                  <span>غذای ثبت‌شده</span>
                </div>

                <div className="food-bank-stat">
                  <strong>{recipes.length}</strong>
                  <span>دستور پخت</span>
                </div>
              </div>
            </div>
          </section>
        )}
        {activeTab === "home" && (
          <section className="tip">
            <span>💡</span>
            <p>یه برنامه خوب، خرید راحت‌تر و غذای خوشمزه‌تر!</p>
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        <button
          className={`nav-item ${activeTab === "home" ? "selected" : ""}`}
          onClick={() => setActiveTab("home")}
        >
          <span>🏠</span>
          <small>خانه</small>
        </button>

        <button
          className={`nav-item ${activeTab === "weekly" ? "selected" : ""}`}
          onClick={() => setActiveTab("weekly")}
        >
          <span>📅</span>
          <small>برنامه هفتگی</small>
        </button>

        <button
          className={`nav-item ${activeTab === "foods" ? "selected" : ""}`}
          onClick={() => setActiveTab("foods")}
        >
          <span>🍲</span>
          <small>غذاها</small>
        </button>

        <button
          className={`nav-item ${activeTab === "recipes" ? "selected" : ""}`}
          onClick={() => setActiveTab("recipes")}
        >
          <span>👩🏻‍🍳</span>
          <small>دستور پخت</small>
        </button>

        <button
          className={`nav-item ${activeTab === "shopping" ? "selected" : ""}`}
          onClick={() => setActiveTab("shopping")}
        >
          <span>🛒</span>
          <small>خرید</small>
        </button>
        <button
          className={`nav-item ${activeTab === "stats" ? "selected" : ""}`}
          onClick={() => setActiveTab("stats")}
        >
          <span>📊</span>
          <small>آمار</small>
        </button>
      </nav>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="food-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal" onClick={() => setModal(null)}>
              ×
            </button>

            {modal === "assign" ? (
              <>
                <span className="modal-emoji">🍽️</span>
                <h2>افزودن غذا به برنامه</h2>
                <p className="selected-food-name">{selectedFood}</p>

                <label className="assignment-label" htmlFor="assignment-day">
                  انتخاب روز
                </label>
                <select
                  id="assignment-day"
                  className="assignment-select"
                  value={modalDay}
                  onChange={(e) => setModalDay(Number(e.target.value))}
                >
                  {days.map((day, index) => (
                    <option key={day.name} value={index}>
                      {day.name}
                    </option>
                  ))}
                </select>

                <label className="assignment-label" htmlFor="assignment-meal">
                  انتخاب وعده
                </label>
                <select
                  id="assignment-meal"
                  className="assignment-select"
                  value={assignmentMeal}
                  onChange={(e) => setAssignmentMeal(e.target.value)}
                >
                  <option value="lunch">☀️ ناهار</option>
                  <option value="dinner">🌙 شام</option>
                </select>

                <button className="save-food" onClick={saveMeal}>
                  افزودن به برنامه
                </button>
              </>
            ) : (
              <>
                {meals[`${days[modalDay].key}-${modal}`] && (
                  <button
                    className="delete-button"
                    onClick={() => deleteMeal(modal, modalDay)}
                  >
                    🗑️ حذف این وعده
                  </button>
                )}

                <span className="modal-emoji">
                  {modal === "lunch" ? "☀️" : "🌙"}
                </span>

                <h2>
                  {modal === "lunch" ? "ناهار چی بخوریم؟" : "شام چی بخوریم؟"}
                </h2>

                <p>اسم غذای موردنظرت رو وارد کن.</p>

                <label className="assignment-label">غذای اول</label>
                <input
                  type="text"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveMeal()}
                  placeholder="اسم غذای اول"
                  autoFocus
                />

                {foodName.trim() &&
                  !foods.some(
                    (food) =>
                      food.trim().toLowerCase() ===
                      foodName.trim().toLowerCase(),
                  ) && (
                    <div className="food-suggestions">
                      {foods
                        .filter(
                          (food) =>
                            food
                              .trim()
                              .toLowerCase()
                              .startsWith(foodName.trim().toLowerCase()) &&
                            food.trim().toLowerCase() !==
                              foodName.trim().toLowerCase(),
                        )
                        .map((food) => (
                          <button
                            type="button"
                            key={food}
                            onClick={() => setFoodName(food)}
                          >
                            🍽️ {food}
                          </button>
                        ))}
                    </div>
                  )}

                <label className="assignment-label">غذای دوم (اختیاری)</label>
                <input
                  type="text"
                  value={foodName2}
                  onChange={(e) => setFoodName2(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveMeal()}
                  placeholder="اسم غذای دوم"
                />

                {foodName2.trim() &&
                  !foods.some(
                    (food) =>
                      food.trim().toLowerCase() ===
                      foodName2.trim().toLowerCase(),
                  ) && (
                    <div className="food-suggestions">
                      {foods
                        .filter(
                          (food) =>
                            food
                              .trim()
                              .toLowerCase()
                              .startsWith(foodName2.trim().toLowerCase()) &&
                            food.trim().toLowerCase() !==
                              foodName2.trim().toLowerCase(),
                        )
                        .map((food) => (
                          <button
                            type="button"
                            key={food}
                            onClick={() => setFoodName2(food)}
                          >
                            🍽️ {food}
                          </button>
                        ))}
                    </div>
                  )}

                {(foodName.trim() || foodName2.trim()) &&
                  [foodName, foodName2].some(
                    (name) =>
                      name.trim() &&
                      !foods.some(
                        (food) =>
                          food.trim().toLowerCase() ===
                          name.trim().toLowerCase(),
                      ),
                  ) && (
                    <label className="add-to-food-bank">
                      <input
                        type="checkbox"
                        checked={addToFoodBank}
                        onChange={(e) => setAddToFoodBank(e.target.checked)}
                      />
                      <span>غذاهای جدید به بانک غذای من هم اضافه شوند</span>
                    </label>
                  )}

                <button className="save-food" onClick={saveMeal}>
                  ذخیره غذا
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {recipeModal && (
        <div className="modal-overlay" onClick={() => setRecipeModal(false)}>
          <div
            className="food-modal recipe-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-modal"
              onClick={() => setRecipeModal(false)}
            >
              ×
            </button>

            <span className="modal-emoji">👩🏻‍🍳</span>
            <h2>
              {editingRecipeId ? "ویرایش دستور پخت" : "ثبت دستور پخت جدید"}
            </h2>

            <label className="assignment-label">نام غذا</label>
            <input
              type="text"
              value={recipeName}
              onChange={(e) => setRecipeName(e.target.value)}
              placeholder="مثلاً لازانیا"
            />
            <label className="assignment-label">
              اتصال به غذای بانک غذا (اختیاری)
            </label>

            <select
              value={recipeFoodId}
              onChange={(e) => setRecipeFoodId(e.target.value)}
            >
              <option value="">بدون اتصال</option>
              {foodRecords.map((food) => (
                <option key={food.id} value={food.id}>
                  {food.name}
                </option>
              ))}
            </select>

            <h3>🥕 مواد اولیه</h3>

            {recipeIngredients.map((ingredient, index) => (
              <div className="recipe-input-row" key={index}>
                <input
                  value={ingredient}
                  onChange={(e) =>
                    setRecipeIngredients((prev) =>
                      prev.map((item, i) =>
                        i === index ? e.target.value : item,
                      ),
                    )
                  }
                  placeholder={`ماده اولیه ${index + 1} و مقدار آن`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setRecipeIngredients((prev) =>
                      prev.length > 1
                        ? prev.filter((_, i) => i !== index)
                        : [""],
                    )
                  }
                >
                  ×
                </button>
              </div>
            ))}

            <button
              type="button"
              className="assign-food-button"
              onClick={() => setRecipeIngredients((prev) => [...prev, ""])}
            >
              ＋ افزودن ماده اولیه
            </button>

            <h3>👩🏻‍🍳 مراحل پخت</h3>

            {recipeSteps.map((step, index) => (
              <div className="recipe-input-row" key={index}>
                <textarea
                  value={step}
                  onChange={(e) =>
                    setRecipeSteps((prev) =>
                      prev.map((item, i) =>
                        i === index ? e.target.value : item,
                      ),
                    )
                  }
                  placeholder={`مرحله ${index + 1}`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setRecipeSteps((prev) =>
                      prev.length > 1
                        ? prev.filter((_, i) => i !== index)
                        : [""],
                    )
                  }
                >
                  ×
                </button>
              </div>
            ))}

            <button
              type="button"
              className="assign-food-button"
              onClick={() => setRecipeSteps((prev) => [...prev, ""])}
            >
              ＋ افزودن مرحله
            </button>

            <h3>⏱️ زمان و تعداد نفرات</h3>

            <label className="assignment-label">زمان پخت (دقیقه)</label>
            <input
              type="number"
              min="0"
              value={recipeCookTime}
              onChange={(e) => setRecipeCookTime(e.target.value)}
            />

            <label className="assignment-label">تعداد نفرات</label>
            <input
              type="number"
              min="1"
              value={recipeServings}
              onChange={(e) => setRecipeServings(e.target.value)}
            />

            <button className="save-food" onClick={saveRecipe}>
              {editingRecipeId ? "ذخیره تغییرات" : "ثبت دستور پخت"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
