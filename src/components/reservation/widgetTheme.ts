// Injected into the Sohis widget's shadow root so it matches the site; selectors target Sohis internals and may need updating if they change their markup
export const WIDGET_THEME_ID = 'site-widget-theme';

export const widgetTheme = `
* {
  --main-color: #9a6d35 !important;
  --action-color: #9a6d35 !important;
  --backgroung-color: #332d25 !important;
  --hoover-color-main: #805a32 !important;
  --hoover-color-second: #805a32 !important;
  font-family: 'Inter', sans-serif;
}

div[style*="245, 249, 250"] { background-color: transparent !important; color: #332d25 !important; }
a { color: #9a6d35; }
a:hover { color: #805a32; }

/* buttons */
.btn { border-radius: 10px; }
.btn:focus-visible, .form-check-input:focus { box-shadow: 0 0 0 3px rgba(154, 109, 53, 0.2) !important; }
.btn-dark { background-color: #332d25; border-color: #332d25; }
.btn-dark:hover, .btn-dark:focus { background-color: #4a4137; border-color: #4a4137; }
.btn-main, .dropdown-menu .btn-secondary, a.btn-secondary { background-color: #9a6d35 !important; border-color: #9a6d35 !important; color: #fff9ef !important; font-weight: 600; }
.btn-main:hover, .btn-main:focus, .btn-main:active, .dropdown-menu .btn-secondary:hover, a.btn-secondary:hover { background-color: #805a32 !important; border-color: #805a32 !important; }
a.btn-secondary { white-space: nowrap; }
.btn-secondary { background-color: #332d25; border-color: #332d25; color: #fff9ef; }
.btn-secondary:hover, .btn-secondary:active { background-color: #4a4137 !important; border-color: #4a4137 !important; }
.card-body > .btn-secondary.w-100 { background-color: #fff; border-color: #e4dace; color: #332d25; }
.card-body > .btn-secondary.w-100:hover { background-color: #f5efe6 !important; border-color: #d9c9b3 !important; color: #332d25; }
.btn-clear, .btn-clear:hover { background-color: transparent !important; color: #9b9184 !important; font-weight: 400; }
.btn-outline-secondary { border-color: #e4dace; color: #5f574d; }
.btn-outline-secondary:hover, .btn-outline-secondary:active { background-color: #f5efe6 !important; border-color: #d9c9b3 !important; color: #332d25 !important; }

/* search bar: one white bar with labelled date and guest fields (labels come from the page) */
#sohis-booking-header { padding: 0 !important; background: transparent !important; }
#sohis-booking-header > .container { padding: 8px; background: #fff; border: 1px solid #d9cfc2; border-radius: 20px; box-shadow: 0 12px 32px rgba(51, 45, 37, 0.10); }
#sohis-booking-header > .container:not(:has(.dropdown)) { padding: 0; background: transparent; border: 0; box-shadow: none; }
#sohis-booking-header .container > .row { --bs-gutter-x: 0; row-gap: 8px; align-items: center; }
#sohis-booking-header .container > .row:has(.nav-item:empty:only-child) > .col-md-8 { flex: 0 0 100%; max-width: 100%; margin-bottom: 0 !important; }
#sohis-booking-header .container > .row:has(.nav-item:empty:only-child) > .col-md-4 { display: none; }
/* multi-booking cart: a compact button at the end of the bar instead of a third of its width */
#sohis-booking-header .container > .row:has(.nav-item .btn) > .col-md-8 { flex: 1 1 0; width: auto; max-width: none; margin-bottom: 0 !important; }
#sohis-booking-header .container > .row:has(.nav-item .btn) > .col-md-4 { flex: 0 0 auto; width: auto; padding: 0 8px; }
#sohis-booking-header .nav-item .btn-dark { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; margin: 0 !important; padding: 0 16px; border-radius: 14px; background-color: #332d25 !important; border-color: #332d25 !important; font-size: 15px; font-weight: 600 !important; }
#sohis-booking-header .nav-item .btn-dark .btn-text { margin: 0 !important; }
#sohis-booking-header .nav-item .btn-dark .badge { min-width: 22px; padding: 4px 7px; border-radius: 999px; background-color: #9a6d35 !important; }
#sohis-booking-header .row.g-0 { row-gap: 4px; }
#sohis-booking-header .dropdown-toggle { display: flex; align-items: center; gap: 16px; width: 100%; min-height: 68px; padding: 0 20px !important; background: transparent !important; border: 0 !important; border-radius: 14px; color: #332d25 !important; font-size: 16px; font-weight: 500; text-align: left; }
#sohis-booking-header .dropdown-toggle:hover, #sohis-booking-header .dropdown-toggle.show { background: #faf6f0 !important; }
#sohis-booking-header .dropdown-toggle::after { margin-left: auto; border-top-width: 6px; border-right-width: 5px; border-left-width: 5px; color: #756c60; }
#sohis-booking-header .dropdown-toggle ion-icon { flex: none; margin: 0 !important; font-size: 22px; color: #9a6d35; }
#sohis-booking-header .dropdown-toggle span { display: block; margin: 0 !important; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 16px; font-weight: 600; line-height: 1.35; }
#sohis-booking-header .dropdown-toggle span::before { display: block; margin-bottom: 2px; font-size: 11px; font-weight: 700; letter-spacing: 0.07em; line-height: 1.2; text-transform: uppercase; color: #9a6d35; }
#sohis-booking-header .dropdown:not(.filter-person-dropdown) > .dropdown-toggle span::before { content: var(--dates-label, none); }
#sohis-booking-header .filter-person-dropdown > .dropdown-toggle span::before { content: var(--guests-label, none); }
#sohis-booking-header .btn-secondary:not(.dropdown-menu *) { min-height: 48px; margin: 0 8px; background-color: #fff !important; border: 1px solid #e4dace !important; color: #332d25 !important; }
#sohis-booking-header .btn-secondary:not(.dropdown-menu *):hover { background-color: #faf6f0 !important; }
@media (min-width: 992px) { #sohis-booking-header .row.g-0 > .col-lg-4 { border-left: 1px solid #efe7dc; padding-left: 8px; } }
@media (max-width: 991px) { #sohis-booking-header .row.g-0 > .col-lg-4 { border-top: 1px solid #efe7dc; padding-top: 4px; margin-top: 0 !important; } }
/* guest picker: one row per guest type with − / + buttons added by the page */
.filter-person-dropdown .dropdown-menu { min-width: 300px; padding: 8px 4px; }
.filter-person-dropdown .dropdown-header { padding: 12px 16px 4px; background: transparent; font-size: 0; white-space: normal; }
.filter-person-dropdown .dropdown-header::before { content: var(--guests-title, none); color: #332d25; font-family: 'Lora', serif; font-size: 17px; font-weight: 500; }
.filter-person-dropdown form .mb-3 { display: flex; align-items: center; gap: 10px; margin: 0 !important; padding: 12px 0; border-bottom: 1px solid #efe7dc; }
.filter-person-dropdown form .form-label { flex: 1; margin: 0; color: #332d25; font-size: 15px; font-weight: 500; }
.filter-person-dropdown input[type="number"] { flex: none; width: 40px; min-height: 0; padding: 0; border: 0; background: transparent; box-shadow: none !important; text-align: center; font-size: 16px; font-weight: 600; -moz-appearance: textfield; }
.filter-person-dropdown input[type="number"]::-webkit-inner-spin-button, .filter-person-dropdown input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
.site-stepper__btn { flex: none; width: 36px; height: 36px; padding: 0; border: 1px solid #d9cfc2; border-radius: 50%; background: #fff; color: #332d25; font-size: 20px; line-height: 1; cursor: pointer; }
.site-stepper__btn { display: inline-flex; align-items: center; justify-content: center; user-select: none; }
.site-stepper__btn:hover { border-color: #9a6d35; color: #9a6d35; }
.site-stepper__btn[aria-disabled="true"] { opacity: 0.35; pointer-events: none; }
.filter-person-dropdown input[type="number"][readonly] { background: transparent; cursor: default; }
.site-stepper__btn:focus-visible { outline: 2px solid #9a6d35; outline-offset: 2px; }
.filter-person-dropdown form > .btn { margin-top: 16px; }

/* dropdown menus and calendar */
.dropdown-menu { padding: 8px; border: 1px solid #e4dace; border-radius: 16px; box-shadow: 0 16px 40px rgba(51, 45, 37, 0.14); }
.dropdown-item { border-radius: 8px; padding: 8px 14px; color: #332d25; }
.dropdown-item:hover { background-color: #f5efe6; }
.dropdown-item.active, .dropdown-item:active { color: #fff9ef; }
.dropdown-menu p.text-decoration-underline, .dropdown-menu p.text-danger, .dropdown-menu p.text-primary { color: #332d25 !important; text-decoration: none !important; font-family: 'Lora', serif; font-size: 18px; font-weight: 500 !important; }
.rdrCalendarWrapper { color: #332d25; }
.rdrNextPrevButton { background: #f5efe6; border-radius: 10px; }
.rdrNextPrevButton:hover { background: #ebdfcd; }
.rdrPprevButton i { border-color: transparent #805a32 transparent transparent; }
.rdrNextButton i { border-color: transparent transparent transparent #805a32; }
.rdrMonthAndYearPickers select { color: #332d25; font-weight: 500; }
.rdrMonthAndYearPickers select:hover { background-color: #f5efe6; }
.rdrMonthName { color: #332d25; font-weight: 600; }
.rdrWeekDay { color: #9b9184; }
.rdrDayDisabled { background-color: transparent; }
.rdrDayDisabled .rdrDayNumber span, .rdrDayPassive .rdrDayNumber span { color: #d3cabd; }
.rdrDayToday .rdrDayNumber span:after { background: #9a6d35 !important; }

/* steps: the page draws its own in the header bar and only reads these to know the current step */
.container.py-5 { padding-top: 28px !important; }
div:has(> #sohis-booking-header) .container { max-width: none; }
.container.py-5 > div:has(> .form-stepper) { display: none !important; }

/* sort and multi-reservation toolbar */
#sorting-options-dropdown-component { min-height: 46px; padding: 0 20px !important; font-size: 15px; background-color: #fff !important; border: 1px solid #cfc3b3 !important; border-radius: 999px; box-shadow: 0 2px 10px rgba(51, 45, 37, 0.08); color: #332d25 !important; font-weight: 600; }
#sorting-options-dropdown-component:hover, #sorting-options-dropdown-component.show { background-color: #faf6f0 !important; border-color: #9a6d35 !important; }
#sorting-options-dropdown-component ion-icon { margin-left: 0 !important; font-size: 18px; color: #9a6d35; }
/* few guests book several apartments, so this is a quiet text switch rather than a pill like the sort */
.btn:has(.form-switch) { min-height: 46px; padding: 0 4px !important; background-color: transparent !important; border: 0 !important; box-shadow: none; }
.btn:has(.form-switch):hover .btn-text::before { color: #332d25; }
.btn:has(.form-switch) .form-check-label, .btn:has(.form-switch) .btn-text { color: #756c60; }
.btn:has(.form-switch) .form-switch { display: flex; align-items: center; gap: 8px; padding-left: 0; }
.btn:has(.form-switch) .form-check-input { flex: none; float: none; width: 34px; height: 19px; margin: 0; cursor: pointer; }
.btn:has(.form-switch) .form-check-input:not(:checked) { background-color: #d9cfc2; border-color: #d9cfc2; background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='3' fill='%23fff'/%3e%3c/svg%3e"); }
.btn:has(.form-switch) .form-check-label { line-height: 1.2; text-align: left; }
.btn:has(.form-switch) .form-check-label .btn-text { font-size: 0; }
.btn:has(.form-switch) .form-check-label .btn-text::before { content: var(--multi-label, none); font-size: 14px; font-weight: 500; }
#sorting-options-dropdown-component .btn-text { font-size: 15px; }
#sorting-options-dropdown-component .btn-text::before { content: var(--sort-prefix, "") " "; color: #5f574d; font-weight: 400; }
.form-check-input { border-color: #cfc3b3; }
.form-check-input:checked { background-color: #9a6d35; border-color: #9a6d35; }

/* room cards */
.card-room {
  overflow: hidden;
  border: 1px solid #e4dace !important;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(51, 45, 37, 0.06) !important;
}
.card-room, .card-price { color: #332d25; }
.card-room .text-muted { color: #756c60 !important; }

/* results count above the list and the "Najtańszy" badge, set by the page */
.text-center.mt-5:has(.card-room) { margin-top: 24px !important; }
.text-center.mt-5:has(.card-room)::before { content: var(--results, none); display: block; margin: 0 0 16px; text-align: left; font-size: 15px; font-weight: 500; color: #5f574d; }
.card-room > .row > .position-relative::before { content: var(--cheapest, none); position: absolute; top: 14px; left: 14px; z-index: 2; padding: 5px 12px; border-radius: 999px; background: #332d25; color: #fff9ef; font-size: 13px; font-weight: 600; }
.card-room .card-body { padding: 28px 28px 0; }
.card-room .card-footer { margin: 20px 28px 0; padding: 20px 0 24px !important; border-top: 1px solid #efe7dc !important; }

.card-title { font-family: 'Lora', serif; font-size: 24px; font-weight: 500 !important; line-height: 1.3; color: #332d25; }
.card-title .card-title { margin: 0; }
.card-gallery-btn { padding: 6px 8px; border: 0; border-radius: 10px; background: transparent !important; color: #9a6d35 !important; line-height: 1; }
.card-gallery-btn:hover, .card-gallery-btn:focus { background: #f5efe6 !important; color: #805a32 !important; }

.card-body > .row { margin-top: 16px !important; }
.card-body > .row > .col-md-8 { flex: 0 0 100%; max-width: 100%; }
.card-body > .row > .col-md-4:empty { display: none; }
.card-description { row-gap: 10px; }
.card-description > div { display: flex; align-items: flex-start; gap: 10px; margin: 0 !important; color: #5f574d; font-size: 15px; line-height: 1.5; }
.card-description ion-icon { flex: none; margin: 2px 0 0 !important; font-size: 18px; color: #9a6d35; }

/* price block, redrawn from values the page sets once it has read the card: badge + old price, price, "Za 2 noce · 540,50 zł / noc" */
.card-room .card-footer:has(.card-price[data-redrawn]) > small:has(.card-nights) { display: none; }
.card-footer small { font-size: 13px; }
.card-footer small i { margin-right: 4px; color: #9a6d35; }
.card-price { margin: 0 0 16px !important; font-size: 30px; font-weight: 700 !important; letter-spacing: -0.01em; }
.card-price[data-redrawn] { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; font-size: 0 !important; }
.card-price[data-redrawn] .text-decoration-line-through { order: 1; display: flex; align-items: center; gap: 10px; font-size: 0 !important; text-decoration: none !important; }
.card-price[data-redrawn] .text-decoration-line-through::before { content: var(--discount, none); padding: 4px 10px; border-radius: 8px; background: #f1e7d8; color: #805a32; font-size: 15px; font-weight: 600; }
.card-price[data-redrawn] .text-decoration-line-through::after { content: var(--old-price, none); font-size: 16px; font-weight: 400; color: #9b9184; text-decoration: line-through; }
.card-price[data-redrawn]::after { order: 2; content: var(--price, none); font-size: 32px; font-weight: 700; line-height: 1.15; letter-spacing: -0.01em; color: #332d25; }
.card-price[data-redrawn]::before { order: 3; content: var(--stay, none); font-size: 14px; font-weight: 400; letter-spacing: 0; color: #756c60; }
.card-footer .d-lg-flex { align-items: center; gap: 12px; }
.card-reserve-btn { margin-left: 0 !important; padding: 12px 28px !important; font-size: 16px; }
.btn-information { padding: 12px 20px; background-color: transparent !important; border-color: #e4dace !important; color: #332d25 !important; font-size: 15px; font-weight: 500; }
.btn-information:hover { border-color: #9a6d35 !important; color: #9a6d35 !important; }

/* step 2: cart, guest form, payment */
.card.shadow:not(.card-room) { overflow: hidden; border: 1px solid #e4dace !important; border-radius: 16px; box-shadow: 0 8px 24px rgba(51, 45, 37, 0.06) !important; }
.card-cart .card:not(.payment-method-card) { overflow: hidden; border: 0; border-radius: 12px; background-color: #faf8f3; }
.cookie-wrapper { display: none !important; }
/* Sohis footer: only the credit stays; "Zgłoś problem" and its own privacy note are hidden (the site footer has the policy) */
footer.pt-3 .row > .col-lg-4:not(:nth-child(2)) { display: none; }
footer.pt-3 .row > .col-lg-4:nth-child(2) { flex: 0 0 100%; max-width: 100%; }
.payment-item { display: none !important; }

/* no availability for the chosen dates */
.alert-danger { padding: 24px 28px !important; background-color: #faf6f0 !important; border: 1px solid #e4dace !important; border-left: 4px solid #9a6d35 !important; border-radius: 12px; color: #5f574d !important; }
.alert-danger .alert-heading { margin-bottom: 6px; font-family: 'Lora', serif; font-size: 20px; font-weight: 500; color: #332d25; }
.alert-danger .alert-heading * { color: #9a6d35; }
.alert-danger:has(> .site-min-stay) > :not(.site-min-stay) { display: none; }
.site-min-stay p { margin: 0; }
/* step 3: the "thank you" box in a soft sage green that sits with the site's warm colours instead of Bootstrap green */
.alert-success { padding: 28px 32px !important; background: linear-gradient(135deg, #f3f7f1 0%, #fbfaf6 100%) !important; border: 1px solid #d5e2d1 !important; border-radius: 16px; box-shadow: 0 6px 20px rgba(51, 45, 37, 0.05); color: #4f5a4c !important; font-size: 16px; line-height: 1.6; text-align: center; }
.alert-success .alert-heading { display: flex; align-items: center; justify-content: center; gap: 12px; margin-bottom: 8px; font-family: 'Lora', serif; font-size: 26px; font-weight: 500; color: #2f4630; }
.alert-success .alert-heading * { color: #6f9470; }
.alert-success .site-thanks-contact { display: flex; flex-direction: column; align-items: center; gap: 14px; margin-top: 20px; padding-top: 20px; border-top: 1px solid #d5e2d1; }
.alert-success .site-thanks-contact p { margin: 0; color: #2f4630; font-weight: 500; }
.alert-success .site-thanks-contact__actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.alert-success .site-thanks-contact__actions a { display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px; border: 1px solid #d5e2d1; border-radius: 999px; background: #fff; color: #2f4630; font-size: 15px; font-weight: 600; text-decoration: none; white-space: nowrap; transition: background-color .2s, border-color .2s; }
.alert-success .site-thanks-contact__actions a:hover { background: #eef4ec; border-color: #b9cfb4; color: #2f4630; }
.alert-success .site-thanks-contact__actions svg { flex: none; color: #6f9470; }
.site-thanks-home { display: flex; justify-content: center; margin-top: 28px; }

/* "only the selected apartment · show all", added by the page when opened from an apartment page */
.site-show-all { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; margin-top: 24px; padding: 14px 16px 14px 20px; background: #f6ecdc; border: 1px solid #e3cfae; border-left: 4px solid #9a6d35; border-radius: 14px; color: #332d25; font-size: 16px; font-weight: 600; text-align: left; }
.site-show-all a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 22px; border-radius: 10px; background: #9a6d35; color: #fff9ef; font-weight: 600; text-decoration: none; white-space: nowrap; box-shadow: 0 4px 12px rgba(154, 109, 53, 0.25); transition: background-color .2s; }
.site-show-all a:hover { background: #805a32; color: #fff9ef; }
@media (max-width: 600px) { .site-show-all a { flex: 1 1 100%; justify-content: center; } }

/* a group too big for one apartment: a ready-made set drawn by the page instead of Sohis's list, sorting and cart */
:host([data-group="full"]) .alert-danger, :host([data-group="cart"]) .toast-success { display: none; }
:host(:is([data-group="busy"], [data-group="set"], [data-group="adding"], [data-group="done"])) :is(.text-center.mt-5, .alert-danger, .bg-cart-bar, .toast-container, .row:has(> .col-md-6 #sorting-options-dropdown-component), #sohis-booking-header .row:has(.nav-item) > .col-md-4) { display: none !important; }
.site-set { margin-top: 24px; background: #fff; border: 1px solid #e4dace; border-radius: 16px; box-shadow: 0 8px 24px rgba(51, 45, 37, 0.06); color: #332d25; text-align: start; }
.site-set__head { padding: 24px 28px; }
.site-set__head h2 { margin: 0; font-family: 'Lora', serif; font-size: 24px; font-weight: 500; line-height: 1.3; }
.site-set__head p { margin: 6px 0 0; font-size: 15px; line-height: 1.5; color: #5f574d; }
.site-set__head p:empty { display: none; }
.site-set__rows { margin: 0; padding: 0; list-style: none; }
.site-set__row { display: grid; grid-template-columns: 148px 1fr auto; gap: 0 20px; align-items: center; padding: 18px 28px; border-top: 1px solid #efe7dc; }
.site-set__photo { display: block; overflow: hidden; aspect-ratio: 4 / 3; border-radius: 12px; background: #f1e7d8; }
.site-set__photo img { display: block; width: 100%; height: 100%; object-fit: cover; }
.site-set__info { min-width: 0; }
.site-set__info > strong { display: block; font-family: 'Lora', serif; font-size: 20px; font-weight: 500; line-height: 1.3; }
.site-set__info > span { display: block; margin-top: 4px; font-size: 15px; color: #5f574d; }
.site-set__links { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 20px; margin-top: 4px; }
.site-set__links a, .site-set__change { display: inline-flex; align-items: center; min-height: 36px; padding: 0; border: 0; background: none; color: #805a32; font-size: 14px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.site-set__links a:hover, .site-set__change:hover { color: #332d25; }
.site-set__price { font-size: 18px; font-weight: 600; text-align: end; white-space: nowrap; }
.site-set__price small { display: block; margin-top: 2px; font-size: 13px; font-weight: 500; color: #3f7a4a; }
.site-set__options { grid-column: 1 / -1; display: grid; gap: 8px; margin-top: 16px; }
.site-set__option { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 56px; padding: 10px 16px; border: 1px solid #e4dace; border-radius: 12px; background: #faf8f3; color: #332d25; text-align: start; cursor: pointer; }
.site-set__option:hover { border-color: #9a6d35; background: #f8f2e9; }
.site-set__option strong { display: block; font-size: 15px; font-weight: 600; }
.site-set__option small { font-size: 13px; color: #756c60; }
.site-set__option b { font-size: 15px; font-weight: 600; white-space: nowrap; }
.site-set__links a:focus-visible, .site-set__change:focus-visible, .site-set__option:focus-visible { outline: 2px solid #9a6d35; outline-offset: 2px; }
.site-set__foot { position: sticky; bottom: 0; z-index: 3; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 24px; padding: 18px 28px; border-top: 1px solid #e3cfae; border-radius: 0 0 15px 15px; background: #f6ecdc; }
.site-set__sum { display: grid; font-size: 14px; color: #5f574d; }
.site-set__sum strong { font-size: 30px; font-weight: 700; line-height: 1.2; letter-spacing: -0.01em; color: #332d25; }
.site-set__sum small { font-size: 14px; }
.site-set__before { display: flex; align-items: center; gap: 10px; margin-top: 4px; }
.site-set__before em { padding: 2px 8px; border-radius: 8px; background: #fff9ef; color: #805a32; font-size: 13px; font-style: normal; font-weight: 600; }
.site-set__before s { color: #756c60; }
.site-set__actions { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.site-set__actions .btn { min-height: 52px; padding: 0 28px; font-size: 16px; }
@media (max-width: 767px) {
  .site-set__head { padding: 20px; }
  .site-set__head h2 { font-size: 21px; }
  .site-set__row { grid-template-columns: 88px 1fr; gap: 0 14px; align-items: start; padding: 16px 20px; }
  .site-set__photo { grid-row: 1 / span 2; }
  .site-set__info > strong { font-size: 17px; }
  .site-set__price { grid-column: 2; margin-top: 4px; font-size: 17px; text-align: start; }
  .site-set__foot { padding: 12px 20px 16px; box-shadow: 0 -8px 24px rgba(51, 45, 37, 0.08); }
  .site-set__sum strong { font-size: 24px; }
  .site-set__actions { flex: 1 1 100%; align-items: stretch; }
  .site-set__actions .site-set__change { justify-content: center; }
}
#sohis-booking-header .filter-person-dropdown > .dropdown-toggle span[data-group] { font-size: 0; }
#sohis-booking-header .filter-person-dropdown > .dropdown-toggle span[data-group]::after { content: attr(data-group); display: block; font-size: 16px; }
.site-thanks-home .btn { padding: 14px 32px; font-size: 16px; }
@media (max-width: 575px) { .alert-success .site-thanks-contact__actions { width: 100%; } .alert-success .site-thanks-contact__actions a { flex: 1 1 100%; justify-content: center; } }
.text-center.mt-5 > h4 { margin: 40px 0 20px !important; font-family: 'Lora', serif; font-size: 22px; font-weight: 500 !important; color: #332d25 !important; }
@media (min-width: 992px) { .card.shadow:has(.btn-action) { position: sticky; top: 24px; } }
.card-body iframe { display: block; border: 0; border-radius: 12px; }
.card-header { padding: 18px 24px !important; border-color: #efe7dc !important; }
.card-header, .card-header > *, .card-header h6 { font-family: 'Lora', serif; font-size: 18px; font-weight: 500 !important; color: #332d25; }
.form-label { color: #332d25; font-weight: 500; }
.form-control, .form-select { min-height: 44px; border-color: #e4dace; border-radius: 10px; color: #332d25; }
.form-control:focus, .form-select:focus { border-color: #9a6d35; box-shadow: 0 0 0 3px rgba(154, 109, 53, 0.15); }
.payment-method-card { border: 1px solid #e4dace !important; border-radius: 12px !important; box-shadow: none !important; transition: border-color 150ms ease, background-color 150ms ease; }
.payment-method-card:hover { border-color: #d9c9b3 !important; }
.payment-method-card.selected { background-color: #f8f2e9 !important; border-color: #9a6d35 !important; box-shadow: inset 0 0 0 1px #9a6d35 !important; }
.table { --bs-table-striped-bg: #faf8f3; border-color: #efe7dc; color: #332d25; }
.table > :not(caption) > * > * { border-color: #efe7dc; }

/* info and gallery popups */
.modal-content { overflow: hidden; border: 0; border-radius: 20px; box-shadow: 0 24px 60px rgba(30, 25, 20, 0.25); }
.modal-header { padding: 18px 24px; background-color: #332d25 !important; border: 0; }
.modal-title { font-family: 'Lora', serif; font-size: 20px; font-weight: 500; color: #fff9ef; }
.modal-body { padding: 24px; color: #5f574d; line-height: 1.6; }
.modal-body :is(h1, h2, h3, h4, h5) { font-family: 'Lora', serif; font-weight: 500; color: #332d25; }
.modal-body i.fas, .modal-body i.fa { color: #9a6d35; }
.nav-item:has(#room-info-tab-tab-rateplanInfo) { order: 2; }
.nav-tabs { gap: 4px; border-bottom: 1px solid #efe7dc; }
.nav-tabs .nav-link { border: 0; border-bottom: 2px solid transparent; border-radius: 0; color: #756c60; font-weight: 500; }
.nav-tabs .nav-link:hover { color: #9a6d35; border-bottom-color: #e4dace; }
.nav-tabs .nav-link.active { background: transparent; color: #332d25; border-bottom-color: #9a6d35; }

@media (max-width: 767px) {
  .container.py-5 { padding-top: 20px !important; }
  .row:has(> .col-md-6 #sorting-options-dropdown-component) { display: grid; grid-template-columns: auto 1fr; gap: 8px; margin: 0; }
  .row:has(> .col-md-6 #sorting-options-dropdown-component) > [class*="col"] { width: auto; padding: 0; }
  .row:has(> .col-md-6 #sorting-options-dropdown-component) :is(.dropdown, .float-md-end) { width: 100%; }
  #sorting-options-dropdown-component .btn-text { font-size: 14px; }
  #sorting-options-dropdown-component, .btn:has(.form-switch) { width: 100%; min-width: 0 !important; min-height: 46px; padding: 0 12px !important; font-size: 14px; }
  .btn:has(.form-switch) .form-switch { justify-content: flex-end; }
  .card-room .card-body { padding: 20px 20px 0; }
  .card-room .card-footer { margin: 16px 20px 0; padding: 16px 0 20px !important; }
  .card-title { font-size: 21px; }
  .card-description > div { flex-basis: 100%; max-width: 100%; }
  .card-footer .d-lg-flex { display: flex; flex-direction: column-reverse; align-items: stretch; }
  .card-footer .d-lg-flex .btn { width: 100%; }
}

/* steps 2-3: Sohis's "Powrót do oferty" button becomes the page's arrow link (the page hides its own) */
#sohis-booking-header > .container:not(:has(.dropdown)) .col-md-8 > .btn-secondary { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; margin: 0; padding: 0 !important; background: transparent !important; border: 0 !important; color: #332d25 !important; font-size: 16px; font-weight: 500; }
#sohis-booking-header > .container:not(:has(.dropdown)) .col-md-8 > .btn-secondary:hover { background: transparent !important; color: #9a6d35 !important; }
#sohis-booking-header > .container:not(:has(.dropdown)) .col-md-8 > .btn-secondary ion-icon { display: none; }
#sohis-booking-header > .container:not(:has(.dropdown)) .col-md-8 > .btn-secondary::before { content: ""; width: 20px; height: 20px; background-color: #9a6d35; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 12H5M12 19l-7-7 7-7'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 12H5M12 19l-7-7 7-7'/%3E%3C/svg%3E") center / contain no-repeat; }
#sohis-booking-header > .container:not(:has(.dropdown)) .col-md-8 > .btn-secondary .btn-text { margin: 0 !important; font-size: 16px; }

/* step 2: booked apartment card */
.card-cart .card .card-title.h5 { margin-bottom: 14px; font-size: 22px; }
.card-cart .card .card-body > div:not(.card-title) { display: grid; gap: 8px; font-size: 15px !important; color: #5f574d; }
.card-cart .card .card-body > div:not(.card-title) p { position: relative; margin: 0 !important; padding-left: 28px; line-height: 24px; }
.card-cart .card .card-body > div:not(.card-title) ion-icon { position: absolute; top: 3px; left: 0; display: block; width: 18px; height: 18px; font-size: 18px; color: #9a6d35; }
.card-cart .card .card-body > div:not(.card-title) p.fw-bold { padding-left: 0; }
.card-cart p:has(> ion-icon[name="enter-outline"])::after { content: var(--checkin-time, none); font-weight: 600; color: #332d25; }
.card-cart p:has(> ion-icon[name="exit-outline"])::after { content: var(--checkout-time, none); font-weight: 600; color: #332d25; }
/* one apartment: its price is the summary's total, so the card doesn't repeat it in another format */
.card-cart .row.g-3:has(> .col-12:only-child) .card .card-body > div:not(.card-title) p.fw-bold { display: none; }
.card-cart .card .card-body > div:not(.card-title) p.fw-bold { margin-top: 8px !important; font-size: 22px; color: #332d25; }

/* step 2: consent box and phone prefix */
.form-group.required.rounded:has([id^="consent-"]) { padding: 14px 16px !important; background-color: #faf6f0 !important; border: 1px solid #e4dace; border-radius: 12px !important; font-size: 14px !important; color: #332d25; }
.form-check:has(> [id^="consent-"]) { display: flex; align-items: flex-start; gap: 12px; margin: 0; padding-left: 0; }
.form-check > [id^="consent-"] { flex: none; float: none; width: 22px; height: 22px; margin: 0; border-width: 2px; cursor: pointer; }
.form-check:has(> [id^="consent-"]) .form-check-label { line-height: 1.5; cursor: pointer; }
/* step 2 validation: only mistakes are marked (no green on filled or optional fields), and the consent message sits under its text */
.was-validated .form-control:valid { border-color: #e4dace !important; background-image: none !important; padding-right: 12px; }
.was-validated .form-control:valid:focus { border-color: #9a6d35 !important; box-shadow: 0 0 0 3px rgba(154, 109, 53, 0.15) !important; }
.was-validated .form-check-input:valid:not(:checked) { border-color: #cfc3b3 !important; }
.was-validated .form-check-input:valid ~ .form-check-label { color: inherit !important; }
.invalid-feedback { font-size: 13px; }
.form-check:has(> [id^="consent-"]) { flex-wrap: wrap; }
.form-check:has(> [id^="consent-"]) > .invalid-feedback { flex-basis: 100%; margin: -4px 0 0 34px; }
.was-validated .form-check:has(> [id^="consent-"]) .form-check-input:invalid ~ .form-check-label { color: #332d25 !important; }
.input-group > div.rounded-start:has(.fi) { background-color: #faf6f0 !important; border: 1px solid #e4dace !important; border-right: 0 !important; }
.input-group > input[name="phonePrefix"] { flex: 0 0 72px; background-color: #faf6f0; border-color: #e4dace; color: #332d25; }
.input-group > input[name="phone"] { text-align: left !important; }

/* step 2: payment methods as full-width choice rows with a radio circle */
.row:has(> .col-md-4 > .payment-method-card) > .col-md-4 { flex: 0 0 100%; width: 100%; max-width: 100%; }
.row:has(> .col-md-4 > .payment-method-card) > .col-md-4[hidden] { display: none; }
.payment-method-card { position: relative; text-align: left !important; }
.payment-method-card::before { content: ""; position: absolute; top: 50%; left: 20px; width: 22px; height: 22px; margin-top: -11px; border: 2px solid #cfc3b3; border-radius: 50%; background: #fff; }
.payment-method-card.selected::before { border: 7px solid #9a6d35; }
.payment-method-card > .card-body { justify-content: flex-start !important; min-height: 0 !important; padding: 16px 20px 16px 58px; }
.payment-method-card .d-flex.flex-column { gap: 2px; color: #5f574d; font-size: 14px; line-height: 1.5; }
.payment-method-card .d-flex.flex-column b { color: #332d25; font-size: 16px; font-weight: 600; }

/* step 2: summary - the item table repeats the breakdown below, so only the breakdown stays */
.cart-sidebar .card-body[data-booked] table.table-bordered { display: none; }
.cart-sidebar p.small:has(+ p.h5) { margin: 0; font-size: 15px; font-weight: 600; color: #332d25; }
.cart-sidebar p.h5.fw-bold { margin: 0; font-size: 26px; color: #332d25; }
.cart-sidebar .d-flex:has(> p.h5) { align-items: baseline !important; }
/* "w tym rabat 64 zł" under the total, when the step 1 price had a discount */
.cart-sidebar .d-flex:has(> p.h5)::after { content: var(--saved, none); flex-basis: 100%; margin-top: 4px; text-align: end; font-size: 13px; font-weight: 600; color: #3f7a4a; }
.cart-sidebar small[style*="0.75em"] { color: #9b9184 !important; }
.btn-action { min-height: 52px; font-size: 17px; }
.btn-action ion-icon[name="cash"] { display: none; }
.btn-action .btn-text { display: inline-block; margin: 0 !important; text-transform: lowercase; }
.btn-action .btn-text::first-letter { text-transform: uppercase; }
/* the page writes this label already cased ("Potwierdzam rezerwację"), with "Teraz nic nie płacisz…" under it */
.cart-sidebar .btn-action .btn-text { text-transform: none; }
.site-pay-note { display: grid; grid-template-columns: 26px 1fr; column-gap: 12px; margin-top: 14px; padding: 14px 16px; border: 1px solid #e3ebdd; border-radius: 12px; background: #f5f8f2; font-size: 13px; line-height: 1.45; color: #5f574d; }
.site-pay-note > i { display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 50%; background: #3f7a4a; color: #fff; }
.site-pay-note > i svg { width: 14px; height: 14px; stroke-width: 2.6; }
.site-pay-note strong { display: block; margin-top: 2px; font-size: 14px; font-weight: 600; color: #2f5d38; }
.site-pay-cancel { grid-column: 1 / -1; display: flex; align-items: flex-start; gap: 8px; margin-top: 10px; padding-top: 10px; border-top: 1px solid #dde7d8; font-size: 13px; font-weight: 500; color: #3f6b45; }
.site-pay-cancel[hidden] { display: none; }
.site-pay-cancel svg { flex: none; width: 14px; height: 14px; margin-top: 2px; stroke-width: 2.2; }

/* step 2: the map and Sohis's own help box are hidden (the page has a help card) */
.row:has(> .col-lg-6 > iframe) > .col-lg-6:has(> iframe) { display: none; }
.row:has(> .col-lg-6 > iframe) > .col-lg-6 { flex: 0 0 100%; width: 100%; max-width: 100%; }
.row:has(> .col-lg-6 > iframe) .list-group { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
.row:has(> .col-lg-6 > iframe) .list-group-item { margin: 0 !important; padding: 0; background: transparent; }
.row:has(> .col-lg-6 > iframe) .list-group-item ion-icon { color: #9a6d35; }
.card-cart:has(.card-body a.btn[href^="tel:"]) { display: none; }

/* multi-booking: the bottom bar matches the site instead of Sohis grey */
.bg-cart-bar { padding: 12px clamp(16px, 4.5vw, 64px) !important; background-color: rgba(255, 255, 255, 0.96) !important; border-top: 1px solid #e4dace; box-shadow: 0 -8px 24px rgba(51, 45, 37, 0.08) !important; }
.bg-cart-bar .btn-action { min-height: 48px; padding: 0 28px !important; font-size: 16px; }
.bg-cart-bar .btn-action .btn-text { text-transform: none; }
.bg-cart-bar .badge { margin-left: 6px; background-color: #fff9ef !important; color: #805a32 !important; }

/* phones: the step 2 booking button stays at the bottom of the screen with the total */
@media (max-width: 991px) {
  div:has(> #sohis-booking-header):has(.cart-sidebar .btn-action) { padding-bottom: 84px; }
  .cart-sidebar .btn-action { position: fixed; right: 16px; bottom: 16px; left: 16px; z-index: 1030; width: auto !important; box-shadow: 0 10px 30px rgba(51, 45, 37, 0.25) !important; }
  .cart-sidebar .btn-action .btn-text::after { content: var(--total, ""); text-transform: none; }
  .bg-cart-bar .btn-action { width: 100%; }
}

/* step 2 spacing: the cart list keeps Bootstrap's gutters (the room-card rule above adds a top margin), and the page starts right under the back link */
.card-cart > .card-body > .row.g-3 { margin-top: calc(-1 * var(--bs-gutter-y)) !important; }
.container.py-5:has(.cart-sidebar) { padding-top: 8px !important; }
.container.py-5:has(.cart-sidebar) > .row > .pt-3 { padding-top: 0 !important; }
.cart-sidebar { padding-top: 0 !important; }

/* step 2 summary: what is booked on top, then the breakdown (0.00 rows hidden), the settlement link, total and button */
.cart-sidebar .card-body { display: flex; flex-direction: column; }
.cart-sidebar .card-body::before { content: var(--booked, none); order: -3; margin-bottom: 14px; padding-bottom: 14px; border-bottom: 1px solid #efe7dc; white-space: pre-line; font-size: 14px; font-weight: 500; line-height: 1.6; color: #332d25; }
.cart-sidebar table.small { order: -2; }
.cart-sidebar table.small tr[data-hide="true"] { display: none; }
.cart-sidebar table.small:not(:has(tr:not([data-hide="true"]))) { display: none; }
.cart-sidebar .text-action { order: -1; align-self: flex-start; margin: -4px 0 4px !important; padding: 0; font-size: 13px; }

/* step 2: invoice Nie / Tak as one pill switch */
form .float-md-end:has(> .btn-outline-secondary) { display: inline-flex; gap: 4px; padding: 4px; background: #f5efe6; border-radius: 999px; }
form .float-md-end:has(> .btn-outline-secondary) > .btn { min-width: 72px; margin: 0 !important; padding: 8px 20px !important; border: 0 !important; border-radius: 999px; font-size: 15px; font-weight: 600; }
form .float-md-end:has(> .btn-outline-secondary) > .btn-secondary { background-color: #fff !important; color: #332d25 !important; box-shadow: 0 2px 6px rgba(51, 45, 37, 0.12); }
form .float-md-end:has(> .btn-outline-secondary) > .btn-outline-secondary { background-color: transparent !important; color: #756c60 !important; }
.form-control::placeholder { color: #a99d8f; }
/* step 2: the "* Pole obowiązkowe" footer is dropped, the red asterisks speak for themselves */
.card-footer:has(> small:only-child > span[style*="red"] + span.text-muted:last-child) { display: none; }

/* phones: the booked apartment is one flat block instead of a card inside a card */
@media (max-width: 767px) {
  .card-cart .col-12 > .card { background-color: transparent !important; border-radius: 0; }
  .card-cart .col-12 > .card > .row > .position-relative { border-radius: 12px !important; }
  .card-cart .col-12 > .card .card-body { min-height: 0 !important; padding: 16px 0 0; }
}

/* layout: the content container's own side padding is removed so cards and step 2 boxes line up with the page title and the search bar */
.container.py-5.position-relative { padding-right: 0 !important; padding-left: 0 !important; }

/* small phones: sort becomes an icon button so it fits on one row with the multi-booking switch (its text stays for screen readers) */
@media (max-width: 575px) {
  #sorting-options-dropdown-component { justify-content: center; width: 46px; padding: 0 !important; }
  #sorting-options-dropdown-component ion-icon { margin: 0 !important; font-size: 20px; }
  #sorting-options-dropdown-component .btn-text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  #sorting-options-dropdown-component::after { display: none; }
  /* short dates ("pt., 4 gru – nd., 6 gru"), only when the page could read Sohis's date text */
  #sohis-booking-header .dropdown:not(.filter-person-dropdown) > .dropdown-toggle span[data-short-dates] { font-size: 0 !important; }
  #sohis-booking-header .dropdown:not(.filter-person-dropdown) > .dropdown-toggle span[data-short-dates]::after { content: var(--short-dates); display: block; font-size: 16px; }
}

/* step 2 booking button: Sohis's moving shine stays, except for visitors who asked their device for reduced motion */
@media (prefers-reduced-motion: reduce) { .btn-payment-glow::before { display: none !important; } }

/* step 2 desktop: the summary only spans its own height, so Sohis's sticky class can keep it on screen while the form scrolls */
@media (min-width: 992px) { .cart-sidebar { align-self: flex-start; top: 24px !important; height: auto !important; } }
`;
